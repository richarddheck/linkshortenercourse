import { NextResponse, type NextRequest } from "next/server";
import { getLinkBySlug } from "@/data/links";

function parseTarget(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/[slug]">,
) {
  const { slug } = await ctx.params;
  const link = await getLinkBySlug(slug);

  if (!link) {
    return new NextResponse("Not found", { status: 404 });
  }

  const target = parseTarget(link.originalUrl);

  // Targets on this app's own origin could redirect back into this route forever.
  if (!target || target.origin === request.nextUrl.origin) {
    return new NextResponse("Invalid link target", { status: 400 });
  }

  return NextResponse.redirect(target, 307);
}
