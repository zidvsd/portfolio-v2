"use client"
import { ViewTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { formatDate, getReadingTime } from "@/lib/utils"
import { Blog } from "@/lib/types/blog"
import { Card } from "../ui/card"
import { ArrowRightIcon } from "@phosphor-icons/react"

export default function BlogHero({ blogHero }: { blogHero: Blog }) {
  return (
    <Link href={`/blog/${blogHero.slug}`} className="group block">
      <Card className="py-0 shadow-sm">
        <div className="grid md:grid-cols-[3fr_2fr]">
          <ViewTransition
            name={`blog-${blogHero.slug}`}
            share="morph"
            default="none"
          >
            <div className="relative aspect-video overflow-hidden bg-muted md:aspect-auto md:min-h-80">
              {blogHero.coverImageUrl && (
                <Image
                  src={blogHero.coverImageUrl}
                  alt={blogHero.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 560px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  preload
                />
              )}
            </div>
          </ViewTransition>

          <div className="flex flex-col justify-between gap-8 p-5 md:p-8">
            <div className="space-y-3">
              <h2 className="text-2xl leading-tight font-bold tracking-tight text-balance transition-colors group-hover:text-primary md:text-3xl">
                {blogHero.title}
              </h2>
              <p className="line-clamp-4 text-sm leading-relaxed text-muted-foreground">
                {blogHero.description}
              </p>
            </div>

            <div className="flex items-end justify-between gap-4 text-sm text-muted-foreground">
              <p>
                <span className="block font-medium text-foreground">
                  {blogHero.category || "General"}
                </span>
                {formatDate(blogHero.datePublished)} ·{" "}
                {getReadingTime(blogHero.content)} min read
              </p>
              <ArrowRightIcon
                size={20}
                className="shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary"
              />
            </div>
          </div>
        </div>
      </Card>
    </Link>
  )
}
