"use client"
import { ViewTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { Blog } from "@/lib/types/blog"
import { getReadingTime } from "@/lib/utils"
import { Card, CardContent, CardFooter } from "../ui/card"

interface BlogCardProps {
  blog: Blog
}
export default function BlogCard({ blog }: BlogCardProps) {
  return (
    <Link href={`/blog/${blog.slug}`} className="group block h-full">
      <Card className="h-full pt-0 shadow-sm">
        <ViewTransition name={`blog-${blog.slug}`} share="morph" default="none">
          <div className="relative aspect-video w-full overflow-hidden border-b bg-muted">
            {blog.coverImageUrl && (
              <Image
                src={blog.coverImageUrl}
                alt={blog.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )}
          </div>
        </ViewTransition>

        <CardContent className="space-y-2 px-5">
          <h3 className="line-clamp-2 text-lg leading-tight font-bold text-balance transition-colors group-hover:text-primary">
            {blog.title}
          </h3>

          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {blog.description}
          </p>
        </CardContent>
        <CardFooter className="mt-auto gap-2 px-5 pt-1 text-muted-foreground">
          <span className="font-medium text-foreground">
            {blog.category || "General"}
          </span>
          <span aria-hidden>·</span>
          {getReadingTime(blog.content)} min read
        </CardFooter>
      </Card>
    </Link>
  )
}
