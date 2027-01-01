'use server'

import { randomBytes } from 'node:crypto'
import { auth } from '@clerk/nextjs/server'
import { refresh } from 'next/cache'
import { z } from 'zod'
import { deleteLinkById, insertLink, updateLinkById } from '@/data/links'

const urlSchema = z
  .url({ protocol: /^https?$/, message: 'Enter a valid http or https URL.' })
  .max(2048, 'URL is too long.')

const slugSchema = z
  .string()
  .regex(
    /^[A-Za-z0-9_-]{3,64}$/,
    'Use 3-64 letters, numbers, hyphens or underscores.',
  )

const createLinkSchema = z.object({
  originalUrl: urlSchema,
  slug: slugSchema.or(z.literal('')),
})

const updateLinkSchema = z.object({
  id: z.int().positive(),
  originalUrl: urlSchema,
  slug: slugSchema,
})

const deleteLinkSchema = z.object({
  id: z.int().positive(),
})

type CreateLinkInput = z.infer<typeof createLinkSchema>
type UpdateLinkInput = z.infer<typeof updateLinkSchema>
type DeleteLinkInput = z.infer<typeof deleteLinkSchema>

type ActionResult = { success: true } | { success: false; error: string }

const SLUG_TAKEN_ERROR = 'That slug is already taken.'
const INVALID_INPUT_ERROR = 'Invalid input.'
const NOT_FOUND_ERROR = 'Link not found.'
const MAX_SLUG_ATTEMPTS = 5

function firstIssueMessage(error: z.ZodError) {
  return error.issues[0]?.message ?? INVALID_INPUT_ERROR
}

function generateSlug() {
  return randomBytes(6).toString('base64url')
}

export async function createLink(input: CreateLinkInput): Promise<ActionResult> {
  const { userId } = await auth.protect()

  const parsed = createLinkSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, error: firstIssueMessage(parsed.error) }
  }

  const { originalUrl, slug } = parsed.data

  if (slug) {
    const result = await insertLink(userId, { originalUrl, slug })
    if (result === 'slug-taken') {
      return { success: false, error: SLUG_TAKEN_ERROR }
    }
  } else {
    let created = false
    for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS && !created; attempt++) {
      const result = await insertLink(userId, {
        originalUrl,
        slug: generateSlug(),
      })
      created = result === 'ok'
    }
    if (!created) {
      return { success: false, error: 'Could not create the link. Try again.' }
    }
  }

  refresh()
  return { success: true }
}

export async function updateLink(input: UpdateLinkInput): Promise<ActionResult> {
  const { userId } = await auth.protect()

  const parsed = updateLinkSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, error: firstIssueMessage(parsed.error) }
  }

  const { id, originalUrl, slug } = parsed.data
  const result = await updateLinkById(userId, id, { originalUrl, slug })

  if (result === 'slug-taken') {
    return { success: false, error: SLUG_TAKEN_ERROR }
  }
  if (result === 'not-found') {
    return { success: false, error: NOT_FOUND_ERROR }
  }

  refresh()
  return { success: true }
}

export async function deleteLink(input: DeleteLinkInput): Promise<ActionResult> {
  const { userId } = await auth.protect()

  const parsed = deleteLinkSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, error: INVALID_INPUT_ERROR }
  }

  const deleted = await deleteLinkById(userId, parsed.data.id)
  if (!deleted) {
    return { success: false, error: NOT_FOUND_ERROR }
  }

  refresh()
  return { success: true }
}
