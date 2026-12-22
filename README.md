# Portfolio v2

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org) [![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev) [![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript)](https://www.typescriptlang.org) [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss)](https://tailwindcss.com)

The personal site of Rashid "Zid" Visda, a full-stack developer from Laguna, Philippines. It has projects, a blog, achievements, a list of the gear I use, and a dashboard fed by live GitHub, WakaTime, Spotify, and Codewars data.

**Live site:** https://zidvsd.site/

## Contents

- [What's inside](#whats-inside)
- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [Design system](#design-system)
- [Editing content](#editing-content)
- [API routes](#api-routes)
- [Development](#development)
- [Making it your own](#making-it-your-own)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## What's inside

| Page | What it shows |
| --- | --- |
| `/` | Intro, live local time, current or last Spotify track, tech stack, featured projects |
| `/about` | Background and work experience |
| `/projects` | Projects with descriptions, languages, and stars pulled from GitHub |
| `/blog` | Markdown posts with filtering, related posts, and comments |
| `/achievements` | Certificates and badges |
| `/dashboard` | GitHub, WakaTime, Spotify, and Codewars activity |
| `/uses` | PC build, peripherals, and editor setup |
| `/contact` | Contact form, links, and a map |
| `/studio/blogs`, `/studio/achievements` | Content management, after signing in |

There is also a Gemini-powered chat assistant on every page, light and dark themes, generated social images at `/og`, and a plain-text site map for AI assistants at `/llms.txt`.

## Tech stack

- **Framework:** Next.js 16 (App Router, Turbopack in development), React 19, TypeScript
- **UI:** Tailwind CSS 4, shadcn/ui on Base UI, Phosphor icons, Motion, Embla Carousel
- **Data:** MongoDB with Mongoose, Supabase Storage for uploaded images
- **Auth:** Better Auth with email and password, GitHub, and Google
- **Services:** Google Gemini, Resend, and the GitHub, Spotify, WakaTime, and Codewars APIs

## Quick start

You need Node.js 20.9 or later, a MongoDB database, and a Supabase project.

```bash
git clone https://github.com/zidvsd/portfolio-v2.git
cd portfolio-v2
npm install
```

Create `.env.local` in the project root using the [template below](#environment-variables), then start the app:

```bash
npm run dev
```

Open http://localhost:3000.

A new database is empty, so add a `profile` document to see the home page intro. Its fields are defined in [models/Profile.ts](models/Profile.ts).

## Environment variables

```env
# Database
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/portfolio_v2

# Auth
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000

# Image uploads
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=

# Social sign-in
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Integrations
GITHUB_TOKEN=
WAKATIME_ACCESS_TOKEN=
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
SPOTIFY_REFRESH_TOKEN=
GEMINI_API_KEY=
RESEND_API_KEY=
```

| Variables | Needed for | Where to get them |
| --- | --- | --- |
| `MONGODB_URI` | Everything. The app throws without it. | [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) or a local instance |
| `BETTER_AUTH_*` | Sign-in and sessions | Any long random string for the secret; your site's URL for the rest |
| `*_SUPABASE_*` | Creating, editing, and deleting posts and achievements | [Supabase](https://supabase.com/dashboard) project settings |
| `GITHUB_CLIENT_*`, `GOOGLE_CLIENT_*` | Social sign-in | [GitHub](https://github.com/settings/developers) and [Google Cloud](https://console.cloud.google.com/apis/credentials) |
| `GITHUB_TOKEN` | Projects and contribution data | [GitHub tokens](https://github.com/settings/tokens) |
| `WAKATIME_ACCESS_TOKEN` | Coding stats | [WakaTime](https://wakatime.com/developers) (OAuth access token) |
| `SPOTIFY_*` | Now playing and playlists | [Spotify dashboard](https://developer.spotify.com/dashboard) |
| `GEMINI_API_KEY` | Chat assistant | [Google AI](https://ai.google.dev/) |
| `RESEND_API_KEY` | Contact form email | [Resend](https://resend.com/keys) |

Codewars uses a public API and needs no key.

- Use `portfolio_v2` as the database name. Better Auth always connects to that name, while the other models use the database named in `MONGODB_URI`.
- In Supabase Storage, create two public buckets named `blog` and `achievements`.
- `SUPABASE_SERVICE_ROLE_KEY` has full access to your Supabase project. Keep it on the server, and never commit it.

## Project structure

```
app/
  (admin)/studio/     Blog and achievement management
  (auth)/             Login and signup
  api/                Route handlers
  <page>/page.tsx     Public pages
  globals.css         Design tokens, base styles, Markdown styles
components/
  ui/                 Shared primitives
  layout/             Page shell, sidebar, top bar, dock, mobile menu
  sections/           Page sections, grouped by page
  dashboard/ blog/ forms/ motion/ skeleton/ themes/
lib/
  services/           Database queries and external APIs
  constants/          Projects, technologies, and gear
  auth/               Better Auth setup and session helpers
  schemas/ types/     Zod schemas and TypeScript types
  seo.ts              Page metadata helper
models/               Mongoose models
proxy.ts              Request proxy that sends signed-out visitors to login
```

Pages are server components that fetch through `lib/services`. Components with browser interaction are marked `"use client"`.

## Design system

[DESIGN.md](DESIGN.md) documents the colors, type, spacing, components, and motion, along with patterns to avoid and known gaps. [PRODUCT.md](PRODUCT.md) covers who the site is for and what it should feel like.

The tokens live in [app/globals.css](app/globals.css). Tailwind 4 is configured there, so there is no `tailwind.config.ts`. To change the accent color, edit `--primary` in both `:root` and `.dark`, and the `--chart-*` and `--sidebar-primary` values that share its hue.

[AGENTS.md](AGENTS.md) gives AI coding agents the project conventions. `CLAUDE.md` imports it.

## Editing content

| Content | Where to change it |
| --- | --- |
| Blog posts | `/studio/blogs`, written in Markdown |
| Achievements | `/studio/achievements` |
| Profile, bio, skills | `profile` collection in MongoDB |
| Work experience | `experiences` collection in MongoDB |
| Projects and featured flags | [lib/constants/projects-config.ts](lib/constants/projects-config.ts) |
| Skill tag colors and icons | [lib/constants/tech-data.ts](lib/constants/tech-data.ts) |
| Gear on `/uses` | [lib/constants/uses.ts](lib/constants/uses.ts), with photos in `public/uses/`. The 3D models are in [components/uses/](components/uses/), and `public/uses/mousepad-art.png` (490:420) is printed on the 3D mousepad if it exists |
| Navigation | [lib/json/navs.json](lib/json/navs.json) |
| Chat assistant persona | [app/api/chat/route.ts](app/api/chat/route.ts) |

A project's `slug` must match its GitHub repository name, because the description, languages, and stars come from there.

Blog categories are `Development`, `Gaming`, `Music`, and `General`.

Database content is cached for 60 seconds. Changes made in the studio show up right away; direct database edits can take about a minute.

## API routes

| Route | Methods | Notes |
| --- | --- | --- |
| `/api/auth/*` | GET, POST | Handled by Better Auth |
| `/api/blog` | GET, POST | Requires sign-in. GET accepts `page`, `limit`, `category`, `tag`, and `featured=true` |
| `/api/blog/[id]` | PATCH, DELETE | Requires sign-in |
| `/api/achievement` | GET, POST | GET accepts `type=certificate` or `type=badge` |
| `/api/achievement/[id]` | PATCH, DELETE | |
| `/api/comments` | GET, POST | GET accepts `type=global` or `blogId`. POST requires sign-in. |
| `/api/comments/[id]` | DELETE | |
| `/api/chat` | POST | 5 requests per 30 seconds |
| `/api/contact` | POST | 3 requests per minute |

Creating or updating a post or achievement takes multipart form data with two fields: `image` (the file) and `document` (the other fields as a JSON string). The image is optional when updating.

**Chat**

```jsonc
// POST /api/chat
{ "message": "What technologies do you use?" }

// Response
{ "text": "Mostly Next.js and TypeScript..." }
```

If the first Gemini model fails, the route tries a second one before returning an error.

**Contact**

```jsonc
// POST /api/contact
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "subject": "Project inquiry",
  "message": "I'd like to work together on..."
}
```

The body is validated with Zod. The message must be 10 to 300 characters.

Comments are limited to 30 reads and 5 posts per minute. Rate limits are counted per IP address in memory, so they reset on restart and aren't shared between server instances.

## Development

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Serve the production build |
| `npm run typecheck` | Check types |
| `npm run format` | Format every `.ts` and `.tsx` file with Prettier |
| `npm run lint` | Run ESLint (currently broken, see below) |

- **Lint:** `npm run lint` fails with `Cannot find module 'eslint-config-next/core-web-vitals'`. The installed `eslint-config-next` is 0.2.4, which doesn't match Next.js 16.
- **Formatting:** much of the code hasn't been formatted yet, so `npm run format` changes over 100 files. For a small change, format only what you touched: `npx prettier --write path/to/file.tsx`.
- **Tests:** there is no automated test suite. Check changes in the browser, in both themes and at mobile and desktop widths.

The site runs on any host that supports Next.js. Set the same environment variables there, with both `BETTER_AUTH_URL` values pointing to the deployed URL.

## Making it your own

Several values are specific to this site and set in code. If you fork it, change these as well as the environment variables:

- **Site URL and name:** [lib/seo.ts](lib/seo.ts), and the metadata and structured data in [app/layout.tsx](app/layout.tsx)
- **GitHub account:** [lib/services/github.ts](lib/services/github.ts)
- **Codewars and Spotify accounts:** [codewars.ts](lib/services/codewars.ts) and [spotify.ts](lib/services/spotify.ts) in `lib/services`
- **Contact form recipient:** [app/api/contact/route.ts](app/api/contact/route.ts)
- **Chat persona:** [app/api/chat/route.ts](app/api/chat/route.ts)
- **Image hosts and domain redirect:** [next.config.mjs](next.config.mjs), including your Supabase hostname
- **Local time and status lines:** [components/LocalClock.tsx](components/LocalClock.tsx)
- **AI site map:** [app/llms.txt/route.ts](app/llms.txt/route.ts)
- **Resume, photos, and icons:** `public/`

## Troubleshooting

**The app throws "Please define the MONGODB_URI environment variable".** Add it to `.env.local`, then restart the development server.

**The home page has no intro.** The `profile` collection is empty. Add one document.

**No projects appear.** Check `GITHUB_TOKEN`, and check that every `slug` in `projects-config.ts` is a real repository. One bad slug makes the whole GitHub request fail.

**Spotify or WakaTime is empty.** The token is probably missing or expired. The server log shows the API's response.

**Uploaded images don't load.** Add your Supabase hostname to `images.remotePatterns` in `next.config.mjs`, and check that the bucket is public.

**Sign-in doesn't work.** Check that both `BETTER_AUTH_URL` values match the address in your browser, and that MongoDB accepts connections from your IP address.

## Contributing

Bug reports and pull requests are welcome.

1. Fork the repository and create a branch.
2. Make your change, following [DESIGN.md](DESIGN.md) for anything visual.
3. Run `npm run typecheck` and `npm run build`.
4. Open a pull request that describes the change, with screenshots if it's visual.

## License

MIT. You're welcome to use this as a starting point for your own site.
