---
name: security-auditor
description: Audits the entire codebase for security vulnerabilities, compiles a list of issues, and fixes them in parallel with Security Issue Fixer sub-agents. Use when the user asks for a security audit, or to analyze the codebase for security vulnerabilities.
---

# Security Auditor

Audit the whole repository, produce a numbered list of security issues, then dispatch one **Security Issue Fixer** sub-agent per issue. Run the fixers in parallel.

## Project security rules

Check these project conventions first. Violations are findings:

- **Authentication** is handled only by Clerk (see `.github/instructions/auth.instructions.md`). Flag hand-rolled auth, missing `auth.protect()` on protected pages, Route Handlers, or Server Actions, and user-owned data reads or writes that do not filter by the signed-in user ID.
- **Data fetching** happens in Server Components through helpers in `/data` (see `.github/instructions/data-fetching.instructions.md`). Flag direct database access from Client Components.
- **Mutations** go through Server Actions, validated with Zod, persisted by `/data` helpers (see `.github/instructions/data-mutations.instructions.md`). Flag mutations without Zod validation or without an ownership check.
- **Secrets**: only `NEXT_PUBLIC_` variables may be referenced from client code.

## Workflow

1. **Inventory.** Run the scanner from the repository root:
   ```powershell
   python .agents\skills\security-auditor\scripts\inventory.py .
   ```
   The JSON output lists source files, dependency manifests, and pattern hits. Treat hits as leads to verify, not confirmed issues.

2. **Read the code.** Do this directly with `view` and `grep`, not through sub-agents. Read every file in `app/`, `data/`, `lib/`, `db/`, `components/` (excluding `components/ui/`), and any middleware, config, and environment example files. Use the scanner hits to focus the reading. Verify each hit in context before you report it.

3. **Compile the issue list.** For each confirmed issue, record:
   - `id`: `SEC-01`, `SEC-02`, and so on
   - `severity`: critical, high, medium, or low
   - `location`: `path:line`
   - `category`: for example injection, broken access control, secret exposure, XSS, insecure transport, weak crypto, vulnerable dependency
   - `description`: what is wrong and how it could be exploited
   - `fix`: the intended remediation

   Show the list to the user in a table, sorted by severity. Don't create a markdown report file unless the user asks for one. If no issues are found, say so and list the areas you covered.

4. **Dispatch fixers in parallel.** Start one `Security Issue Fixer` sub-agent per issue with `mode: background`. Each prompt must be self-contained and include:
   - the issue's full record (id, severity, location, category, description, fix)
   - the instruction to make a surgical change that fixes only this issue
   - the instruction to follow the project rules in `.github/instructions/`
   - the instruction not to modify unrelated code

   **Avoid conflicts.** If several issues touch the same file, put them in one sub-agent, or run those agents in sequence. Parallel edits to one file can overwrite each other.

5. **Collect results.** Wait for each fixer's completion notification, then read its result once. Record which issues were fixed, which were skipped, and why.

6. **Verify.** Run the smallest relevant checks for the changed files, such as `npm run lint` and `npx tsc --noEmit`. Re-run the scanner and confirm the fixed hits are gone. Review the combined diff with `git --no-pager diff` for unintended changes.

7. **Report.** Summarize the final state: issues found, issues fixed, issues still open (with reasons), and any follow-up the user must do manually, such as rotating a leaked secret. A secret found in the repository must be rotated, because removing it from the code does not remove it from git history.

## Guardrails

- Do not print or copy real secret values into your output. Refer to them by file and line only.
- Do not commit changes unless the user asks.
- Do not change dependency versions without the user's approval, because upgrades can break the build. Report vulnerable dependencies with their fixed versions instead.
