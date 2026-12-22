import type { MetadataRoute } from "next"
import { getBlogs } from "@/lib/services/queries"
import { getProjects } from "@/lib/services/github"
import { MY_PROJECTS } from "@/lib/constants/projects-config"
import { SITE_URL } from "@/lib/seo"
import type { Blog } from "@/lib/types/blog"

// Regenerate hourly so new posts show up without a redeploy.
export const revalidate = 3600

// `lastModified` is only set where we know the real date. Google ignores the
// field site-wide once it looks unreliable, so never fill it with `new Date()`.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [allBlogs, repos]: [
    Blog[],
    { slug: string; readmeUpdatedAt: string | null }[],
  ] = await Promise.all([getBlogs(), getProjects()])

  const blogs = allBlogs.filter((b) => b.isPublished !== false)
  const blogModified = (b: Blog) => b.updatedAt ?? b.datePublished
  const newestPost = blogs.map(blogModified).filter(Boolean).sort().at(-1)

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, images: [`${SITE_URL}/images/profile-picture.jpg`] },
    { url: `${SITE_URL}/about` },
    { url: `${SITE_URL}/projects` },
    {
      url: `${SITE_URL}/blog`,
      ...(newestPost && { lastModified: newestPost }),
    },
    { url: `${SITE_URL}/achievements` },
    { url: `${SITE_URL}/dashboard` },
    { url: `${SITE_URL}/uses` },
    { url: `${SITE_URL}/contact` },
  ]

  // A project page is its README, so the README's last commit is its lastmod.
  const projectPages = MY_PROJECTS.map((p) => {
    const updated = repos.find((r) => r.slug === p.slug)?.readmeUpdatedAt
    return {
      url: `${SITE_URL}/projects/${p.slug}`,
      ...(updated && { lastModified: updated }),
      images: [`${SITE_URL}${p.image}`],
    }
  })

  const blogPages = blogs.map((b) => ({
    url: `${SITE_URL}/blog/${b.slug}`,
    ...(blogModified(b) && { lastModified: blogModified(b) }),
    ...(b.coverImageUrl && { images: [b.coverImageUrl] }),
  }))

  return [...staticPages, ...projectPages, ...blogPages]
}
