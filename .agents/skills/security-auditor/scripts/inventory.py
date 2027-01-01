"""Inventory a codebase for security audit triage.

Walks the repository (skipping dependency, build, and VCS folders) and prints
JSON with:
  - source files and dependency manifests that are in scope for the audit
  - pattern hits for common security smells, with file and line numbers

Standard library only. Usage:
  python inventory.py [root] [--max-hits N]
"""

import argparse
import json
import os
import re
import sys

SKIP_DIRS = {
    "node_modules", ".git", ".next", "dist", "build", "out", "coverage",
    ".turbo", ".vercel", "__pycache__", ".venv", "venv",
}

SOURCE_EXTS = {
    ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".py", ".go", ".rb",
    ".java", ".cs", ".php", ".rs", ".sql", ".sh", ".ps1", ".yml", ".yaml",
    ".json", ".toml", ".html",
}

MANIFESTS = {
    "package.json", "package-lock.json", "pnpm-lock.yaml", "yarn.lock",
    "requirements.txt", "pyproject.toml", "Pipfile", "poetry.lock",
    "go.mod", "go.sum", "Gemfile", "Gemfile.lock", "pom.xml", "build.gradle",
    "Cargo.toml", "Cargo.lock", "composer.json",
}

# (label, regex). Hits are leads to verify, not confirmed vulnerabilities.
PATTERNS = [
    ("hardcoded-secret", re.compile(
        r"(?i)(api[_-]?key|secret|token|password|passwd)\s*[:=]\s*['\"][^'\"\s]{8,}['\"]")),
    ("private-key-material", re.compile(r"-----BEGIN (RSA |EC |OPENSSH |)PRIVATE KEY-----")),
    ("dangerous-html", re.compile(r"dangerouslySetInnerHTML|innerHTML\s*=|v-html")),
    ("code-eval", re.compile(r"\beval\s*\(|new Function\s*\(")),
    ("shell-exec", re.compile(r"child_process|execSync|os\.system\(|subprocess\..*shell\s*=\s*True")),
    ("raw-sql", re.compile(r"sql\.raw\(|\.execute\s*\(\s*[`'\"].*\$\{")),
    ("tls-disabled", re.compile(r"rejectUnauthorized\s*:\s*false|verify\s*=\s*False|NODE_TLS_REJECT_UNAUTHORIZED")),
    ("unvalidated-redirect", re.compile(r"redirect\(\s*(searchParams|params|req|request)")),
    ("insecure-random", re.compile(r"Math\.random\(\)")),
    ("server-secret-in-client", re.compile(r"process\.env\.(?!NEXT_PUBLIC_)[A-Z_]*(SECRET|KEY|TOKEN|PASSWORD)")),
    ("weak-hash", re.compile(r"createHash\(\s*['\"](md5|sha1)['\"]|hashlib\.(md5|sha1)\(")),
    ("cors-wildcard", re.compile(r"Access-Control-Allow-Origin['\"]?\s*[:,]\s*['\"]\*['\"]")),
    ("http-url", re.compile(r"['\"]http://(?!localhost|127\.0\.0\.1)")),
]


def iter_files(root):
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for name in filenames:
            yield os.path.join(dirpath, name)


def scan_file(path, rel, hits, max_hits):
    try:
        with open(path, "r", encoding="utf-8", errors="ignore") as fh:
            for lineno, line in enumerate(fh, start=1):
                for label, rx in PATTERNS:
                    if rx.search(line):
                        hits.append({
                            "pattern": label,
                            "file": rel,
                            "line": lineno,
                            "text": line.strip()[:200],
                        })
                        if len(hits) >= max_hits:
                            return
    except OSError as exc:
        print(f"warning: could not read {rel}: {exc}", file=sys.stderr)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("root", nargs="?", default=".")
    parser.add_argument("--max-hits", type=int, default=300)
    args = parser.parse_args()

    root = os.path.abspath(args.root)
    sources, manifests, hits = [], [], []

    for path in iter_files(root):
        rel = os.path.relpath(path, root).replace(os.sep, "/")
        name = os.path.basename(path)
        ext = os.path.splitext(name)[1].lower()

        if name in MANIFESTS:
            manifests.append(rel)
        if ext in SOURCE_EXTS or name.startswith(".env"):
            sources.append(rel)
            if len(hits) < args.max_hits:
                scan_file(path, rel, hits, args.max_hits)

    report = {
        "root": root,
        "sourceFileCount": len(sources),
        "sourceFiles": sorted(sources),
        "dependencyManifests": sorted(manifests),
        "patternHits": hits,
        "patternHitsTruncated": len(hits) >= args.max_hits,
    }
    json.dump(report, sys.stdout, indent=2)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
