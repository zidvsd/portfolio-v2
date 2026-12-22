import { ViewTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRightIcon } from "@/components/icons"
import { PushPinIcon } from "@phosphor-icons/react/dist/ssr"
import { Card, CardHeader, CardContent } from "./ui/card"
import Tilt from "./motion/Tilt"

interface ProjectCardProps {
  repo: {
    slug: string
    name: string
    image?: string
    isFeatured?: boolean
    stars?: number
    description?: string
    languages: { name: string }[]
  }
}

export function ProjectCard({ repo }: ProjectCardProps) {
  const isFeatured = repo.isFeatured === true

  return (
    <Tilt>
      <Card className="flex h-full flex-col overflow-hidden py-0">
        <Link
          href={`/projects/${repo.slug}`}
          className="group flex flex-1 cursor-pointer flex-col transition-all hover:border-primary/50 hover:shadow-md"
        >
          <CardHeader className="p-0">
            <div className="relative h-56 w-full overflow-hidden border-b bg-muted">
              <ViewTransition
                name={`project-${repo.slug}`}
                share="morph"
                default="none"
              >
                <Image
                  src={repo.image || "/images/projects/placeholder.png"}
                  alt={repo.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </ViewTransition>

              {isFeatured && (
                <div className="absolute top-4 right-4 z-10">
                  <span className="flex items-center gap-1.5 rounded-full bg-yellow-400 px-3 py-1 text-[10px] font-bold tracking-widest text-black uppercase shadow-lg ring-1 ring-yellow-500/50">
                    Featured
                    <PushPinIcon
                      size={12}
                      weight="fill"
                      className="-rotate-45"
                    />
                  </span>
                </div>
              )}

              <div className="absolute inset-0 flex items-center justify-center bg-background/10 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100 dark:bg-background/10">
                <div className="flex translate-y-2 items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold tracking-widest text-primary-foreground uppercase shadow-xl transition-transform duration-300 group-hover:translate-y-0">
                  View Project
                  <ArrowUpRightIcon size={16} weight="bold" />
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex grow flex-col p-5">
            <h3 className="text-xl font-bold tracking-tight">{repo.name}</h3>

            <p
              className={`mt-2 line-clamp-2 min-h-10 text-muted-foreground ${
                isFeatured ? "text-base" : "text-sm"
              }`}
            >
              {repo.description ||
                "A full-stack web development project built with modern technologies."}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {repo.languages.map((lang) => (
                <span
                  key={lang.name}
                  className="rounded-md border bg-secondary/30 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-secondary-foreground uppercase"
                >
                  {lang.name}
                </span>
              ))}
            </div>
          </CardContent>
        </Link>
      </Card>
    </Tilt>
  )
}
