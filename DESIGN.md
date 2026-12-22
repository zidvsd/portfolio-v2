---
name: Portfolio v2
description: Zid's personal site. Quiet zinc surfaces, one indigo accent, compact type, real live data.
colors:
  background: "oklch(1 0 0)"
  background-dark: "oklch(0.1449 0 129.63)"
  foreground: "oklch(0.141 0.005 285.823)"
  foreground-dark: "oklch(0.985 0 0)"
  card: "oklch(1 0 0)"
  card-dark: "oklch(0.21 0.006 285.885)"
  primary: "oklch(0.457 0.24 277.023)"
  primary-dark: "oklch(0.398 0.195 277.366)"
  primary-foreground: "oklch(0.962 0.018 272.314)"
  muted: "oklch(0.967 0.001 286.375)"
  muted-dark: "oklch(0.274 0.006 286.033)"
  muted-foreground: "oklch(0.552 0.016 285.938)"
  muted-foreground-dark: "oklch(0.705 0.015 286.067)"
  border: "oklch(0.92 0.004 286.32)"
  border-dark: "oklch(1 0 0 / 10%)"
  input: "oklch(0.92 0.004 286.32)"
  input-dark: "oklch(1 0 0 / 15%)"
  ring: "oklch(0.705 0.015 286.067)"
  ring-dark: "oklch(0.552 0.016 285.938)"
  destructive: "oklch(0.577 0.245 27.325)"
  destructive-dark: "oklch(0.704 0.191 22.216)"
  chart-1: "oklch(0.785 0.115 274.713)"
  chart-2: "oklch(0.585 0.233 277.117)"
  chart-3: "oklch(0.511 0.262 276.966)"
  chart-4: "oklch(0.457 0.24 277.023)"
  chart-5: "oklch(0.398 0.195 277.366)"
typography:
  hero:
    fontFamily: "Geist, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    letterSpacing: "-0.025em"
  page-title:
    fontFamily: "Geist, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    letterSpacing: "-0.025em"
  section-title:
    fontFamily: "Geist, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    letterSpacing: "-0.025em"
  card-title:
    fontFamily: "Geist, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
  body:
    fontFamily: "Geist, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  ui:
    fontFamily: "Geist, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.625
  spec:
    fontFamily: "Geist Mono, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
rounded:
  sm: "0.27rem"
  md: "0.36rem"
  lg: "0.45rem"
  xl: "0.63rem"
  2xl: "0.81rem"
  full: "9999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
components:
  button-default:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.ui}"
    rounded: "{rounded.md}"
    height: "1.75rem"
    padding: "0 0.5rem"
  input:
    textColor: "{colors.foreground}"
    typography: "{typography.ui}"
    rounded: "{rounded.md}"
    height: "1.75rem"
    padding: "0.125rem 0.5rem"
  card:
    textColor: "{colors.foreground}"
    typography: "{typography.ui}"
    rounded: "{rounded.md}"
    padding: "1rem 1.5rem"
  badge:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.full}"
    height: "1.25rem"
    padding: "0.125rem 0.5rem"
---

# Design System: Portfolio v2

## Overview

The site should feel like Zid's own workstation: calm, compact, and full of
things that are actually true right now. Neutral zinc surfaces carry the
content, a single indigo marks what is active or clickable, and personality
comes from live data and small details instead of decoration.

Light and dark are equally important. Check both for every change.

**Where things live**

| What                                       | Source of truth                                              |
| ------------------------------------------ | ------------------------------------------------------------ |
| Tokens, base styles, `.prose`              | [app/globals.css](app/globals.css)                           |
| Primitives (shadcn `base-mira` on Base UI) | [components/ui/](components/ui/)                             |
| Motion wrappers                            | [components/motion/](components/motion/)                     |
| Loading states                             | [SkeletonLoader.tsx](components/skeleton/SkeletonLoader.tsx) |
| Audience, purpose, principles              | [PRODUCT.md](PRODUCT.md)                                     |

If this file and the code disagree, the code is right. Fix this file in the same
change.

## Colors

One accent hue (indigo, about 277) on zinc neutrals. Use the semantic Tailwind
classes (`bg-card`, `text-muted-foreground`, `border-border`), which switch
themes on their own.

- **Primary** fills buttons, active markers, progress bars, and small section
  icons. Use it as a fill in both themes, always with `primary-foreground`.
- **Muted foreground** is for descriptions, metadata, and labels.
- **Chart 1 to 5** run from light to dark indigo. `chart-2` is also the focus
  outline and text-selection color.
- **Destructive** is for delete actions and errors only.

### Accent text and contrast

`primary` gets darker in dark mode, so it works as a fill but not as text there.

| Pair                             | Contrast    | Use for                         |
| -------------------------------- | ----------- | ------------------------------- |
| `primary` on light background    | 8.07        | Any text                        |
| `primary` on dark background     | 1.96        | Fills only, never text or icons |
| `chart-1` on dark background     | 9.85        | Any text                        |
| `chart-2` on dark background     | 4.32        | Large text and icons            |
| `muted-foreground`, light / dark | 4.83 / 7.53 | Any text at full opacity        |

`text-primary` handles this for you: as text it uses `--primary-text`, which is
`primary` in light and `chart-1` in dark. `bg-primary` and `border-primary` still
use the fill color. Don't add `dark:text-chart-1` by hand.

### Colors outside the tokens

A raw color is acceptable only when it carries outside meaning:

- Brand marks: Spotify `#1DB954`, and the per-technology colors in
  [tech-data.ts](lib/constants/tech-data.ts).
- Status: `emerald-500` for the live dot, `yellow-400` for the Featured tag, blue
  and amber for certificate and badge labels.
- Data: the blue contribution heatmap.

## Typography

Geist Sans for everything. Geist Mono only for machine-like values: clock times
and hardware specs, usually with `tabular-nums`.

| Role               | Classes                                                            | Where                                                                                 |
| ------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Hero               | `text-3xl font-bold tracking-tight md:text-4xl`                    | Home headline only                                                                    |
| Page title         | `text-2xl font-bold tracking-tight`                                | One `h1` per page                                                                     |
| Section title      | `text-lg font-semibold tracking-tight`                             | `h2` within a page                                                                    |
| Home section title | `text-lg font-bold tracking-widest uppercase` with a `size-6` icon | Home page only                                                                        |
| Card title         | `text-base font-bold`                                              | `CardTitle`                                                                           |
| Body               | `text-base`, or `text-sm` in cards                                 | Paragraphs, capped at 65ch; 56 to 58ch for long reading, because Geist's `ch` is wide |
| UI                 | `text-xs/relaxed font-medium`                                      | Buttons, inputs, card text                                                            |
| Micro label        | `text-[10px] font-bold tracking-widest uppercase`                  | Tags on cards                                                                         |

Blog posts and READMEs render inside `.prose`, which hides the Markdown `h1`
because the page already supplies the title.

## Layout

- **Shell:** [NavShell.tsx](components/layout/NavShell.tsx) offers three layouts
  from `lg` up, saved in the `nav-layout` cookie so the server renders the right
  one. `side` (default) is a sticky 280px sidebar inside a 1440px container.
  `top` is a 64px bar. `dock` is a floating dock plus the same bar without links.
  Content is about 940px wide in all three. Below `lg`, everyone gets a sticky
  blurred header with a menu drawer.
- **Page padding** comes from [NavShell.tsx](components/layout/NavShell.tsx):
  `px-4 md:px-6 lg:px-8 py-6`. Pages should not add their own outer padding.
- **Page header:** `h1`, then one `text-muted-foreground` sentence, wrapped in
  `space-y-2`, followed by `<hr className="border-border" />`.
- **Rhythm:** `gap-2` inside a group, `gap-4` between cards, `space-y-6` or
  `space-y-8` between sections.
- **Card grids:** one column on mobile, two from `md`, three on wide screens for
  image cards.
- **Detail pages** (a post or a project): back link, title, one-line description,
  framed image, then the text beside a 13rem column of facts that stays in view.
- **Lists of facts** use a ruled `dl`, as on [/uses](app/uses/page.tsx), not a
  grid of cards.

## Elevation & Depth

Depth comes from borders and tone first, then light shadows.

- `shadow-md` for cards at rest.
- `shadow-xl` and `shadow-2xl` for things that float: the menu drawer, chat
  button, and chat panel.
- `Card` has a faint primary gradient that strengthens on hover. Don't add a
  second gradient on top.
- `backdrop-blur` belongs to the header bars, the dock, and overlays on images.

## Shapes

Corners are tight. The base `--radius` is 0.45rem, and the scale derives from it.

- `rounded-md` for cards, buttons, and inputs.
- `rounded-lg` for navigation rows and 40px icon links.
- `rounded-full` for badges, skill tags, avatars, and status dots.
- `rounded-3xl` for the chat panel only.

## Components

Look in [components/ui/](components/ui/) before building something new.

- **Button:** variants `default`, `outline`, `secondary`, `ghost`, `destructive`,
  `link`. The default is 28px tall, and `lg` is 32px. Standalone icon links use
  40px targets. To style a link as a button, apply `buttonVariants()` to `Link`;
  don't nest a link inside a button. It works in server components too.
- **Card:** compose with `CardHeader`, `CardTitle`, `CardContent`, and
  `CardFooter`. The root uses only `className` and `children`; see Known gaps.
- **Badge:** 20px pill for short status or category text.
- **StatGrid** and **StatTile** ([stat-title.tsx](components/ui/stat-title.tsx))
  show metrics as one ruled table, not separate cards. Highlight at most one per
  grid. **ListTile** ([list-tile.tsx](components/ui/list-tile.tsx)) shows a ranked
  list with bars that fill when seen.
- **Dashboard sections** start with
  [SectionHeader](components/dashboard/SectionHeader.tsx).
- **TableOfContents** ([TableOfContents.tsx](components/TableOfContents.tsx))
  links to the `h2`s inside an element and marks the one being read.
- **Input:** 28px tall, `text-sm` on mobile and `text-xs` from `md`.
- **Navigation:** the active row has a neutral fill that slides to it, a bold
  icon, and a trailing arrow. The top bar marks it with an underline, the dock
  with a primary tile. Items come from [navs.json](lib/json/navs.json). A new
  icon must also be added to `IconMap` in
  [nav-items.ts](components/layout/nav-items.ts), which every layout uses.
- **Hero rig** ([HeroRig.tsx](components/sections/home/HeroRig.tsx)): a still
  image that becomes live 3D on desktop, reusing the models in
  `components/uses/rig-models.tsx`. Its monitor shows the time and the last
  played track with album art, so `NowStrip` is hidden wherever the 3D runs. If those models change visibly, retake
  `public/images/rig.png`.
- **ImageLightbox:** wrap any image worth enlarging.
- **3D viewer** ([components/uses/](components/uses/)): the interactive rig on
  `/uses`. Models are in millimetres and keyed by their label in `uses.ts`, so
  renaming a label there means renaming it in `rig-store.ts` and `RigScene.tsx`.
  Product colors are raw hex on purpose. three.js loads lazily, renders only when
  something changes, and leaves wheel and vertical-swipe scrolling to the page
  until the visitor clicks in.
- **Loading, empty, and error states:** every async section needs a
  `SkeletonLoader` variant shaped like its content. If an integration returns
  nothing, hide the section or show a short, plain message.
- **Icons:** Phosphor only. Import from `@phosphor-icons/react/dist/ssr` in
  server components and `@phosphor-icons/react` in client components.
- **Toasts:** `toast` from `sonner`.

### Motion

Motion is short and happens once. It confirms that something arrived or changed.

| Need                          | Use                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| Content visible on first load | `animate-fade-up`, staggered with `style={{ "--i": index }}`                               |
| Section below the fold        | `InView`                                                                                   |
| Group of small items          | `StaggerWrapper` with `StaggerItem`                                                        |
| Hover                         | `transition-colors`, or a transform of 200 to 300ms                                        |
| Image zoom on hover           | `group-hover:scale-105` over 500ms                                                         |
| Project cards, certificates   | `Tilt`, up to 5 degrees toward the cursor                                                  |
| Opening a project or post     | `<ViewTransition share="morph">` with the same `name` on the card image and the page image |
| Reading progress              | `.reading` on the article, `.reading-progress` on an empty first child                     |
| Music playing                 | The record on the dashboard spins only while Spotify is playing                            |
| Line beside a list            | `scroll-rail`, which fills as it scrolls into view                                         |
| Switching nav layout          | View transition named `site-nav`                                                           |

3D must stay cheap: load three.js after the page is idle, only on capable
desktops, and stop drawing when nothing moves.

Page transitions are already handled by `MotionWrapper`. Prefer
`animate-fade-up` near the top of a page because it doesn't wait for hydration.
Reduced motion is automatic for `motion/react` and `animate-fade-up`; other
looping CSS animations need a `motion-reduce:` class.

## Do's and Don'ts

### Do

- Start from an existing page or component and extend its pattern.
- Use real data. Mark unknown facts as TODO, as `lib/constants/uses.ts` allows.
- Write copy in first person: short, specific, and lightly funny.
- Keep the visible focus style, and give icon-only controls an `aria-label`.
- Check light and dark, at about 375px and 1280px wide.

### Don't

- Don't use cream or off-white page backgrounds, serif display type, or a second
  accent hue.
- Don't use gradient text, glowing blobs, or decorative background grids.
- Don't italicize accent words in headings. Italics are for quiet empty or idle
  messages.
- Don't add numbered section labels such as "01 / About".
- Don't set labels or headings in mono.
- Don't make regular buttons pill-shaped. The round chat button is the exception.
- Don't put an uppercase eyebrow above every heading.
- Don't hardcode a hex value or a `zinc-*` class where a token exists.
- Don't invent stats, testimonials, logos, or filler copy.

## Known gaps

These exist in the code today. Don't copy them into new work, and fix them only
when the task covers them.

- **Spotify tokens:** `--color-spotify` and `--color-spotify-light` point to
  variables that are never defined, so `text-spotify` has no color. Components use
  `#1DB954` directly.
- **`Card` drops props:** `size`, `id`, `onClick`, ARIA attributes, and other
  props passed to the root are ignored.
- **Mixed neutrals:** navigation uses `neutral-100` / `neutral-800`, and several
  dashboard and form components use `zinc-*`, where `muted` tokens would fit.
- **`accent` button variant:** unused, and nearly identical to `default`.
