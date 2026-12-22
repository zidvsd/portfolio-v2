import { ViewTransition } from "react"
import Image from "next/image"
import { Blog } from "@/lib/types/blog"
import { formatDate, getReadingTime } from "@/lib/utils"
import { parseMarkdownContent } from "@/lib/markdown-parser"
import { Badge } from "../ui/badge"
import BackButton from "../ui/back-button"

export default function BlogSinglePage({ blog }: { blog: Blog }) {
  const tags = Array.isArray(blog.tags) ? blog.tags : []

  return (
    <article className="reading">
      <div className="reading-progress" aria-hidden />

      <header className="space-y-4">
        <BackButton url="/blog" label="Back to Blog" />
        <h1 className="max-w-[24ch] text-3xl leading-tight font-bold tracking-tight text-balance md:text-4xl">
          {blog.title}
        </h1>
        {blog.description && (
          <p className="max-w-[60ch] text-lg text-pretty text-muted-foreground">
            {blog.description}
          </p>
        )}
      </header>

      {blog.coverImageUrl && (
        <ViewTransition name={`blog-${blog.slug}`} share="morph" default="none">
          <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-md border bg-muted">
            <Image
              src={blog.coverImageUrl}
              alt={blog.title}
              fill
              className="object-cover"
              preload
              sizes="(max-width: 1024px) 100vw, 940px"
            />
          </div>
        </ViewTransition>
      )}

      <div className="mt-8 grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,58ch)_13rem] lg:justify-between">
        <aside className="lg:order-last">
          <dl className="flex flex-wrap gap-x-8 gap-y-4 border-b pb-6 text-sm lg:sticky lg:top-24 lg:flex-col lg:border-b-0 lg:pt-5 lg:pb-0">
            <div>
              <dt className="text-muted-foreground">Published</dt>
              <dd className="font-medium">{formatDate(blog.datePublished)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Reading time</dt>
              <dd className="font-medium">
                {getReadingTime(blog.content ?? "")} min read
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Category</dt>
              <dd className="font-medium">{blog.category}</dd>
            </div>
            {tags.length > 0 && (
              <div>
                <dt className="mb-1.5 text-muted-foreground">Tags</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </aside>

        <div
          className="prose min-w-0 wrap-break-word"
          dangerouslySetInnerHTML={{
            __html: parseMarkdownContent(blog.content ?? ""),
          }}
        />
      </div>
    </article>
  )
}
