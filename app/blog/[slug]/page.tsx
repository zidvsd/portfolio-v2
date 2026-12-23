export const revalidate = 60
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { SkeletonLoader } from "@/components/skeleton/SkeletonLoader"
import RelatedBlogsSection from "@/components/sections/blog/RelatedBlogsSection"
import BlogSinglePage from "@/components/blog/BlogSinglePage"
import BlogCommentSection from "@/components/sections/blog/BlogCommentSection"
import { getUserSession } from "@/lib/auth/auth-util"
import type { Metadata } from "next"
import { getBlogBySlug } from "@/lib/services/queries"
import {
  breadcrumbJsonLd,
  pageMetadata,
  PERSON_JSON_LD,
  SITE_URL,
} from "@/lib/seo"
import JsonLd from "@/components/JsonLd"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params

  const blog = await getBlogBySlug(slug)

  if (!blog || blog.isPublished === false) {
    return {
      title: "Blog Not Found",
      description: "The requested blog post does not exist.",
      robots: { index: false },
    }
  }

  return pageMetadata({
    title: blog.title,
    description:
      blog.description ||
      "Read this article on web development, React, and Next.js.",
    path: `/blog/${slug}`,
    // Facebook/LinkedIn/X can't render AVIF previews; use the generated card.
    image:
      blog.coverImageUrl && !/\.avif$/i.test(blog.coverImageUrl)
        ? blog.coverImageUrl
        : undefined,
    type: "article",
    publishedTime: blog.datePublished,
    modifiedTime: blog.updatedAt,
    tags: blog.tags,
  })
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  if (!slug) notFound()
  const [user, blog] = await Promise.all([
    getUserSession(),
    getBlogBySlug(slug),
  ])

  if (!blog || blog.isPublished === false) notFound()

  const url = `${SITE_URL}/blog/${slug}`
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: blog.title,
        description: blog.description,
        image: blog.coverImageUrl ? [blog.coverImageUrl] : undefined,
        datePublished: blog.datePublished,
        dateModified: blog.updatedAt ?? blog.datePublished,
        url,
        mainEntityOfPage: url,
        keywords: blog.tags?.join(", "),
        articleSection: blog.category,
        author: PERSON_JSON_LD,
        publisher: PERSON_JSON_LD,
      },
      breadcrumbJsonLd([
        { name: "Blog", path: "/blog" },
        { name: blog.title, path: `/blog/${slug}` },
      ]),
    ],
  }

  return (
    <div className="space-y-12">
      <JsonLd data={jsonLd} />
      <BlogSinglePage blog={blog} />

      <Suspense fallback={<SkeletonLoader variant="related-blogs" />}>
        <RelatedBlogsSection blog={blog} />
      </Suspense>
      <Suspense fallback={<SkeletonLoader variant="related-blogs" />}>
        <BlogCommentSection user={user} blogId={blog._id.toString()} />
      </Suspense>
    </div>
  )
}
