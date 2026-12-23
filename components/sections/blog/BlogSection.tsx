import { getBlogs } from "@/lib/services/queries"
import BlogList from "@/components/blog/BlogList"
export const dynamic = "force-dynamic"
export default async function BlogSection() {
  const blogs = (await getBlogs()).filter(
    (b: { isPublished?: boolean }) => b.isPublished !== false
  )

  return (
    <>
      <section>
        <BlogList blogData={blogs} />
      </section>
    </>
  )
}
