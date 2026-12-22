import { ViewTransition } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeHighlight from "rehype-highlight"
import rehypeRaw from "rehype-raw"
import rehypeSlug from "rehype-slug"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import BackButton from "@/components/ui/back-button"
import TableOfContents from "@/components/TableOfContents"
import Image from "next/image"
import {
  ArrowUpRightIcon,
  GithubLogoIcon,
  StarIcon,
  GitForkIcon,
} from "@phosphor-icons/react/dist/ssr"

interface ProjectDetailProps {
  name: string
  slug: string
  image?: string
  description?: string | null
  githubUrl: string
  deployUrl?: string | null
  topics: string[]
  stars: number
  forks: number
  readme: string
}

export default function ProjectDetail({
  name,
  slug,
  image,
  description,
  githubUrl,
  deployUrl,
  topics,
  stars,
  forks,
  readme,
}: ProjectDetailProps) {
  const cleanedReadme = readme.replace(/Live demo:\s*https?:\/\/[^\s\n]+/gi, "")

  return (
    <div className="reading">
      <div className="reading-progress" aria-hidden />

      <header className="space-y-4">
        <BackButton />
        <h1 className="text-3xl leading-tight font-bold tracking-tight text-balance md:text-4xl">
          {name}
        </h1>
        {description && (
          <p className="max-w-[60ch] text-lg text-pretty text-muted-foreground">
            {description}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {deployUrl && (
            <a
              href={deployUrl}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({
                className: "group h-10 gap-2 px-4 text-sm",
              })}
            >
              Live Demo
              <ArrowUpRightIcon className="transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          )}
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({
              variant: "outline",
              className: "h-10 gap-2 px-4 text-sm",
            })}
          >
            <GithubLogoIcon className="size-5" /> Source Code
          </a>
          <p className="flex items-center gap-4 text-sm text-muted-foreground tabular-nums sm:ml-2">
            <span className="flex items-center gap-1">
              <StarIcon size={18} aria-label="Stars" /> {stars}
            </span>
            <span className="flex items-center gap-1">
              <GitForkIcon size={18} aria-label="Forks" /> {forks}
            </span>
          </p>
        </div>
      </header>

      {image && (
        <ViewTransition name={`project-${slug}`} share="morph" default="none">
          <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-md border bg-muted shadow-md">
            <Image
              src={image}
              alt={`${name} preview`}
              fill
              className="object-cover object-top"
              preload
              sizes="(max-width: 1024px) 100vw, 940px"
            />
          </div>
        </ViewTransition>
      )}

      <div className="mt-8 grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_13rem]">
        <aside className="lg:order-last">
          <div className="space-y-8 lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
            {topics.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {topics.map((topic) => (
                  <Badge key={topic} variant="secondary">
                    {topic}
                  </Badge>
                ))}
              </div>
            )}
            <div className="hidden lg:block">
              <TableOfContents target="readme" />
            </div>
          </div>
        </aside>

        <section className="min-w-0 rounded-md border bg-card/30">
          <p className="border-b px-4 py-2.5 font-mono text-xs text-muted-foreground sm:px-6">
            README.md
          </p>
          <div
            id="readme"
            className="prose max-w-none px-4 pb-6 wrap-break-word sm:px-6"
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSlug, rehypeHighlight, rehypeRaw]}
              // The page already has its own h1, so a README's title becomes an h2.
              components={{ h1: ({ node, ...props }) => <h2 {...props} /> }}
            >
              {cleanedReadme}
            </ReactMarkdown>
          </div>
        </section>
      </div>
    </div>
  )
}
