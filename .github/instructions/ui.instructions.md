---
name: UI Guidelines
description: Build all UI in this app with shadcn/ui components. Read before creating or changing any page, layout, component or style.
applyTo: "**/*.tsx,**/*.css,components.json"
---

# UI: shadcn/ui only

All UI in this app is built with shadcn/ui components. Do not create custom components unless absolutely necessary.

## Read the shadcn skill first

Before writing or changing UI, read [the shadcn skill](../../.agents/skills/shadcn/SKILL.md) and the files in [its rules folder](../../.agents/skills/shadcn/rules/) that apply to the task. The skill is the source of truth for how to use shadcn here. Do not rely on memory for component names or APIs.

Then get the current state of the project and the docs for each component you will use:

```bash
npx shadcn@latest info --json
npx shadcn@latest docs <component>
```

Fetch the URLs printed by `docs` before writing code.

## Project setup

Confirm against `info` output and [components.json](../../components.json) if in doubt.

- Style `base-nova`, built on **Base UI**, not Radix. Use the `render` prop for custom triggers, not `asChild`.
- Next.js App Router with React Server Components. Add `"use client"` only to files that need state, effects, event handlers or browser APIs.
- Tailwind CSS v4. Theme variables live in [app/globals.css](../../app/globals.css).
- Components live in `@/components/ui`. Import `cn` from `@/lib/utils`.
- Icons come from `lucide-react`.
- Package manager is npm, so run the CLI with `npx shadcn@latest`.

## Choosing what to render

Work down this list and stop at the first step that meets the need:

1. Use a component already in [components/ui](../../components/ui/).
2. Add one with `npx shadcn@latest add <component>`. Find it with `npx shadcn@latest search @shadcn -q "<term>"`.
3. Compose several shadcn components, for example `Card` + `FieldGroup` + `Input` + `Button` for a form.
4. Use a built-in `variant` or `size`.
5. Only if none of the above can work, write a custom component.

Never hand-write a replacement for something shadcn provides, such as a styled `<button>`, `<input>`, modal, dropdown, badge, table or loading skeleton.

Plain HTML elements are fine for page structure and layout (`main`, `header`, `section`, `div` with flex or grid classes) and for text (`h1`, `p`).

Ask before adding from a registry other than `@shadcn`.

## When a custom component is unavoidable

- State why no shadcn component or composition works.
- Build it from shadcn components and Base UI primitives where possible.
- Put it in `@/components`, not `@/components/ui`, which is reserved for shadcn components.
- Follow the same styling rules as below.

Files that only compose shadcn components into a feature (for example a link creation form) are allowed. Create one when it is reused or needs to be a client component, not to wrap a single shadcn component.

## Styling

- Use semantic tokens (`bg-background`, `text-muted-foreground`, `bg-primary`), never raw colors like `bg-purple-700` or `#383838`.
- Use `className` for layout, not to override a component's colors or typography.
- Do not add manual `dark:` color overrides.
- Use `flex` or `grid` with `gap-*`, not `space-x-*` or `space-y-*`.

## Common cases in this app

- **Links styled as buttons:** apply `buttonVariants()` to `Link` or `<a>`. Do not render a link through `Button`, which gives it `role="button"`.
- **Clerk triggers:** pass a shadcn `Button` as the child of `SignInButton` and `SignUpButton`.

```tsx
<SignUpButton>
  <Button>Sign Up</Button>
</SignUpButton>
```

## Existing code

Some starter markup in [app/layout.tsx](../../app/layout.tsx) and [app/page.tsx](../../app/page.tsx) predates these rules. Do not copy its patterns. Migrate it when you are already changing that part of the UI.
