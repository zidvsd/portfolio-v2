<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project guide

Personal site of a full-stack developer. Next.js 16 App Router, React 19, Tailwind 4, shadcn/ui on Base UI, MongoDB, Supabase Storage.

- **Before UI work, read [DESIGN.md](DESIGN.md).** It covers tokens, components, motion, patterns to avoid, and known gaps. Update it when you change the design system.
- **Before writing copy or adding a page, read [PRODUCT.md](PRODUCT.md)** for audience and principles.
- Setup, environment variables, and content locations are in [README.md](README.md).

## Conventions

- Fetch data in server components through `lib/services`. Database reads use `unstable_cache` with tags, so a write must expire the matching tag (`revalidateTag` in route handlers, `updateTag` in server actions).
- Build page metadata with `pageMetadata()` from `lib/seo.ts`.
- When adding a public page, also add it to `lib/json/navs.json`, the `IconMap` in `components/layout/nav-items.ts`, `app/sitemap.ts`, and `app/llms.txt/route.ts`.
- Profile, posts, achievements, and experience come from the database. Don't hardcode them, and don't invent facts about the owner.
- The chat assistant uses Google Gemini through `@google/genai`.

## Checking your work

- Run `npm run typecheck`. For UI changes, also look at the page in light and dark, at mobile and desktop widths.
- `npm run lint` is broken by a mismatched `eslint-config-next`, so a failure there isn't caused by your change.
- Format only the files you touched (`npx prettier --write <file>`). `npm run format` rewrites over 100 unrelated files.
- There is no test suite.
