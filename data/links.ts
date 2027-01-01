import 'server-only'

import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/db'
import { linksTable } from '@/db/schema'

export type LinkWriteResult = 'ok' | 'slug-taken' | 'not-found'

const UNIQUE_VIOLATION = '23505'

function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error
  while (typeof current === 'object' && current !== null) {
    if ('code' in current && current.code === UNIQUE_VIOLATION) return true
    current = 'cause' in current ? current.cause : null
  }
  return false
}

export async function getLinksByUserId(userId: string) {
  return db
    .select({
      id: linksTable.id,
      originalUrl: linksTable.originalUrl,
      slug: linksTable.slug,
      createdAt: linksTable.createdAt,
    })
    .from(linksTable)
    .where(eq(linksTable.userId, userId))
    .orderBy(desc(linksTable.createdAt))
}

export async function insertLink(
  userId: string,
  values: { originalUrl: string; slug: string },
): Promise<LinkWriteResult> {
  try {
    await db.insert(linksTable).values({ userId, ...values })
    return 'ok'
  } catch (error) {
    if (isUniqueViolation(error)) return 'slug-taken'
    throw error
  }
}

export async function updateLinkById(
  userId: string,
  id: number,
  values: { originalUrl: string; slug: string },
): Promise<LinkWriteResult> {
  try {
    const updated = await db
      .update(linksTable)
      .set(values)
      .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
      .returning({ id: linksTable.id })

    return updated.length > 0 ? 'ok' : 'not-found'
  } catch (error) {
    if (isUniqueViolation(error)) return 'slug-taken'
    throw error
  }
}

export async function deleteLinkById(userId: string, id: number) {
  const deleted = await db
    .delete(linksTable)
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
    .returning({ id: linksTable.id })

  return deleted.length > 0
}

export async function getLinkBySlug(slug: string) {
  const [link] = await db
    .select({ id: linksTable.id, originalUrl: linksTable.originalUrl })
    .from(linksTable)
    .where(eq(linksTable.slug, slug))
    .limit(1)

  return link ?? null
}
