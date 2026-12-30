---
name: Data Fetching Guidelines
description: All data fetching in this app is done in Server Components through helper functions in /data that wrap Drizzle queries. Read before creating or changing anything that reads data.
applyTo: "**/*.ts,**/*.tsx"
---

# Data fetching: Server Components and `/data` helpers only

Every read follows one path. Do not fetch data any other way.

```
Server Component -> helper function in /data -> Drizzle -> database
```

## Server Components

- Fetch data only in Server Components (pages, layouts and other components without `'use client'`).
- Get data by calling a helper from `/data`. Never import `db`, `@/db`, `@/db/schema` or `drizzle-orm` into a component, and never write raw SQL there.
- A Client Component that needs data receives it as props from a Server Component. Pass only the fields it renders.
- `cacheComponents` is enabled in [next.config.ts](../../next.config.ts), so put uncached reads inside a `<Suspense>` boundary (or a `loading.tsx` for a page).

## Helper functions in `/data`

- `/data` is at the project root. Import it with `@/data/...` and group helpers by resource, such as `data/links.ts`.
- All read queries live here. Each helper wraps a Drizzle query using `db` from [db/index.ts](../../db/index.ts) and tables from [db/schema.ts](../../db/schema.ts).
- Use Drizzle's query APIs, not raw SQL.
- Start each file with `import 'server-only'`. Never add `'use server'`, which would expose the helpers as Server Actions callable from the client.
- Call read helpers from Server Components. Server Actions use helpers as described in the [data mutation guidelines](data-mutations.instructions.md).
- For user-owned data, take `userId` as an argument and filter by it in the query. The Server Component gets it from Clerk, as described in the [auth guidelines](auth.instructions.md).
- Select and return only the columns the caller needs.

## Never

- Fetch data in a Client Component, whether with `useEffect`, `fetch`, SWR, React Query or `use()`.
- Create a Route Handler or Server Action to read data.
- Query the database directly from a component, page or layout.

If a requirement seems to need any of these, stop and ask.

## Example

`linksTable` is illustrative. Use the tables that exist in the schema.

```ts
// data/links.ts
import 'server-only'

import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { linksTable } from '@/db/schema'

export async function getLinksByUserId(userId: string) {
  return db
    .select({ id: linksTable.id, slug: linksTable.slug, url: linksTable.url })
    .from(linksTable)
    .where(eq(linksTable.userId, userId))
}
```

```tsx
// app/dashboard/page.tsx (needs a loading.tsx next to it)
import { auth } from '@clerk/nextjs/server'
import { getLinksByUserId } from '@/data/links'

export default async function DashboardPage() {
  const { userId } = await auth.protect()
  const links = await getLinksByUserId(userId)

  return (
    <ul>
      {links.map((link) => (
        <li key={link.id}>{link.url}</li>
      ))}
    </ul>
  )
}
```
