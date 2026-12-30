---
name: Data Mutation Guidelines
description: All data mutations in this app are done through Server Actions, called from Client Components, validated with Zod and persisted by helper functions in /data that wrap Drizzle queries. Read before creating or changing anything that creates, updates or deletes data.
applyTo: "**/*.ts,**/*.tsx"
---

# Data mutations: Server Actions only

Every create, update and delete follows one path. Do not mutate data any other way.

```
Client Component -> Server Action -> helper function in /data -> Drizzle -> database
```

## Client Components

- Call Server Actions only from Client Components (`'use client'`).
- Call the action from an event handler, inside `startTransition` to get a pending state.
- Pass a plain, typed object. In forms, handle `onSubmit`, call `event.preventDefault()` and build that object. Do not pass a Server Action to a `<form action>` or `formAction`, which sends `FormData`.

## Server Actions

- Put them in a file named `actions.ts`, next to the component that calls them, with `'use server'` at the top.
- Give every argument a strict TypeScript type, inferred from its Zod schema with `z.infer`. Never use `FormData`, `any`, `unknown` or a loose type such as `Record<string, unknown>`.
- Validate all arguments with Zod before using them. Types are not checked at runtime, and anyone can call an action with a direct `POST`. Use `safeParse` and only use the parsed data afterwards.
- Authenticate inside every action with `await auth.protect()`, as described in the [auth guidelines](auth.instructions.md). Never accept `userId` as an argument.
- Read and write data only through helpers in `/data`. Never import `db`, `@/db`, `@/db/schema` or `drizzle-orm`, and never write or run raw SQL.
- Return a typed result for expected failures, such as invalid input or a missing record, instead of throwing. Never return raw errors to the client.
- After a successful mutation, update the UI with `refresh` or `updateTag` from `next/cache`, or `revalidatePath`.

## Helper functions in `/data`

- Every insert, update and delete lives in a helper in `/data` that wraps a Drizzle query, grouped by resource with the read helpers, such as `data/links.ts`.
- Use Drizzle's query APIs, not raw SQL.
- Start each file with `import 'server-only'`. Never add `'use server'`.
- For user-owned data, take `userId` as an argument. Set it on inserts, and filter by it on updates and deletes.

## Zod

`zod` must be a direct dependency in `package.json`. If it is not listed, run `npm install zod` rather than relying on a copy installed by another package.

## Never

- Mutate data from a Server Component, a Route Handler or a Client Component `fetch`.
- Define a Server Action inline in a component.
- Query the database directly from a Server Action.

If a requirement seems to need any of these, stop and ask.

## Example

`linksTable` is illustrative. Use the tables that exist in the schema.

```ts
// data/links.ts
import 'server-only'

import { and, eq } from 'drizzle-orm'
import { db } from '@/db'
import { linksTable } from '@/db/schema'

export async function updateLinkUrl(userId: string, id: number, url: string) {
  const [link] = await db
    .update(linksTable)
    .set({ url })
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
    .returning({ id: linksTable.id })

  return link
}
```

```ts
// app/dashboard/actions.ts
'use server'

import { auth } from '@clerk/nextjs/server'
import { refresh } from 'next/cache'
import { z } from 'zod'
import { updateLinkUrl } from '@/data/links'

const updateLinkSchema = z.object({
  id: z.int().positive(),
  url: z.url({ protocol: /^https?$/ }),
})

type UpdateLinkInput = z.infer<typeof updateLinkSchema>

type ActionResult = { success: true } | { success: false; error: string }

export async function updateLink(input: UpdateLinkInput): Promise<ActionResult> {
  const { userId } = await auth.protect()

  const parsed = updateLinkSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, error: 'Enter a valid URL.' }
  }

  const link = await updateLinkUrl(userId, parsed.data.id, parsed.data.url)
  if (!link) {
    return { success: false, error: 'Link not found.' }
  }

  refresh()
  return { success: true }
}
```

```tsx
// app/dashboard/edit-link-form.tsx
'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { updateLink } from './actions'

export function EditLinkForm({ id, url }: { id: number; url: string }) {
  const [value, setValue] = useState(url)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    startTransition(async () => {
      const result = await updateLink({ id, url: value })
      setError(result.success ? null : result.error)
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <Input
        type="url"
        aria-label="URL"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <Button type="submit" disabled={isPending}>
        Save
      </Button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
```

The form shows the data flow only. Follow the [UI guidelines](ui.instructions.md) when building it.
