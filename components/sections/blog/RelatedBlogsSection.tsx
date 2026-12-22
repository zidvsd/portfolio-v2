import { getRelatedBlogs } from "@/lib/services/queries"
import BlogCard from "@/components/blog/BlogCard"
import { buttonVariants } from "@/components/ui/button"
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr"
import Link from "next/link"
import InView from "@/components/motion/InView"
import { Blog } from "@/lib/types/blog"

export default async function RelatedBlogsSection({ blog }: { blog: Blog }) {
  if (!blog) return null

  const relatedBlogs = await getRelatedBlogs(blog.category, blog.slug)
  if (relatedBlogs.length === 0) return null

  return (
    <section className="space-y-6 border-t pt-8">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold tracking-tight">
          More in {blog.category}
        </h2>
        <Link
          href="/blog"
          className={buttonVariants({ variant: "ghost", size: "lg" })}
        >
          View More
          <ArrowRightIcon />
        </Link>
      </div>
      <InView className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {relatedBlogs.map((related: Blog) => (
          <BlogCard key={related._id} blog={related} />
        ))}
      </InView>
    </section>
  )
}
