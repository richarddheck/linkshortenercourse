import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { linksTable } from "@/db/schema";

export async function getLinkBySlug(slug: string) {
  const [link] = await db
    .select({ id: linksTable.id, originalUrl: linksTable.originalUrl })
    .from(linksTable)
    .where(eq(linksTable.slug, slug))
    .limit(1);

  return link ?? null;
}
