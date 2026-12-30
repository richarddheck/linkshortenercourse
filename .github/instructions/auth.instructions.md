---
name: Auth Guidelines
description: All authentication in this app is handled by Clerk. Read before creating or changing anything involving sign-in, sign-up, sessions, users, route protection or user-owned data.
applyTo: "**/*.ts,**/*.tsx"
---

# Auth: Clerk only

All authentication in this app is handled by [Clerk](https://clerk.com/docs/reference/nextjs/overview) through `@clerk/nextjs`. Do not handle auth any other way.

## Read the Clerk skill first

Any time you generate or change Clerk-related code, first read [the clerk-nextjs-patterns skill](../../.agents/skills/clerk-nextjs-patterns/SKILL.md) and the files in [its references folder](../../.agents/skills/clerk-nextjs-patterns/references/) that apply to the task. The skill is the source of truth for how to use Clerk here. Do not rely on memory for Clerk APIs.

## Never

- Add another auth library or service, such as NextAuth/Auth.js, Better Auth, Lucia, Passport, Supabase Auth, Auth0 or Firebase Auth.
- Write custom auth: password storage or hashing, your own sessions, JWTs or auth cookies, or your own OAuth, magic link or one-time code flows.
- Store credentials or session data in the database. Reference a user only by their Clerk `userId`.
- Build custom sign-in, sign-up or account forms. Use Clerk's components.
- Use `createRouteMatcher`, which is deprecated.

If a requirement seems to need any of these, stop and ask.

## Project setup

- `ClerkProvider` wraps the app in [app/layout.tsx](../../app/layout.tsx).
- `clerkMiddleware()` lives in [proxy.ts](../../proxy.ts). Keep it bare and keep its `matcher`. It is not where routes are protected, and there is no `middleware.ts`.
- `cacheComponents` is enabled in [next.config.ts](../../next.config.ts), so auth reads need a Suspense boundary.

## Server

- Import `auth` and `currentUser` from `@clerk/nextjs/server`, and always `await` them.
- Protect every private page, Route Handler and Server Action inside the resource itself. A check in a layout or in `proxy.ts` is not enough.
- Use `await auth.protect()` for this. For a Route Handler that must return `401` rather than `404`, check `isAuthenticated` from `await auth()` instead.
- A page that calls `auth.protect()` needs a `loading.tsx` next to it.
- Get `userId` from Clerk on the server. Never accept it from the client (form data, query string, request body or action arguments).
- Scope every read, update and delete of user-owned data to that `userId`. Being signed in does not mean the user owns the record.
- Never call `auth()` inside `'use cache'`. Read the `userId` outside and pass it in.

```ts
'use server'

import { auth } from '@clerk/nextjs/server'

export async function createLink(input: CreateLinkInput) {
  const { userId } = await auth.protect()
  // validate input with Zod, then save it with userId through a /data helper
}
```

See the [data mutation guidelines](data-mutations.instructions.md) for the full Server Action rules.

## Client and UI

- Use Clerk's components (`SignInButton`, `SignUpButton`, `UserButton`, `Show`) and hooks (`useAuth`, `useUser`) from `@clerk/nextjs`.
- Wrap `Show`, and any Server Component that reads auth, in `<Suspense>`.
- Hiding UI is not protection. Still check auth on the server.
- Follow the [UI guidelines](ui.instructions.md) for anything visual, including shadcn `Button` children for Clerk triggers.

## Secrets

Clerk keys come from environment variables. Never hardcode or commit them, and never expose `CLERK_SECRET_KEY` to client code.
