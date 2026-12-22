import type { Metadata } from "next"

export const SITE_URL = "https://zidvsd.site"
export const SITE_NAME = "Rashid Visda"

type PageMetaInput = {
  title: string
  description: string
  path: string
  image?: string
  type?: "website" | "article" | "profile"
  noIndex?: boolean
  publishedTime?: string
  modifiedTime?: string
  tags?: string[]
}

/** Default social image rendered by app/og/route.tsx. */
export const ogImageUrl = (title: string) =>
  `/og?title=${encodeURIComponent(title)}`

/** Breadcrumb trail for a detail page, e.g. Home > Blog > Post. */
export const breadcrumbJsonLd = (trail: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "" }, ...trail].map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: `${SITE_URL}${item.path}`,
  })),
})

/** Points at the full Person node in app/layout.tsx. */
export const PERSON_JSON_LD = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: SITE_NAME,
  url: SITE_URL,
}

// Next.js replaces (not merges) a parent's openGraph/twitter objects, so every
// page builds the full set here to keep canonical, OG image and cards consistent.
export function pageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  noIndex,
  publishedTime,
  modifiedTime,
  tags,
}: PageMetaInput): Metadata {
  const images = [image ?? ogImageUrl(title)]
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      images,
      ...(type === "article" && { publishedTime, modifiedTime, tags }),
    },
    twitter: { card: "summary_large_image", title, description, images },
    ...(noIndex && { robots: { index: false, follow: true } }),
  }
}
