"use client"

import Image from "next/image"
import {
  ArrowSquareOutIcon,
  CertificateIcon,
  MedalIcon,
} from "@phosphor-icons/react"
import { Achievement } from "@/lib/types/achievement"
import { cn } from "@/lib/utils"
import { buttonVariants } from "./ui/button"
import ImageLightbox from "./ImageLightbox"
import Tilt from "./motion/Tilt"

interface AchievementProps {
  data: Achievement
  /** Image beside the text instead of above it, for a card that spans the row. */
  wide?: boolean
}

export default function AchievementCard({ data, wide }: AchievementProps) {
  const isCertificate = data.type === "certificate"
  const Icon = isCertificate ? CertificateIcon : MedalIcon

  return (
    <article
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-md border bg-card/50 shadow-md",
        wide && "md:grid md:grid-cols-[3fr_2fr]"
      )}
    >
      <div
        className={cn(
          "relative aspect-4/3 border-b bg-muted/60",
          wide && "md:border-r md:border-b-0"
        )}
      >
        <div className="absolute inset-4 sm:inset-6">
          <Tilt>
            <ImageLightbox
              src={data.supabaseUrl}
              alt={data.alt}
              className="flex size-full items-center justify-center"
            >
              <Image
                src={data.supabaseUrl}
                alt={data.alt}
                width={800}
                height={600}
                sizes="(max-width: 768px) 100vw, 560px"
                className="h-auto max-h-full w-auto max-w-full rounded-sm shadow-xl"
              />
            </ImageLightbox>
          </Tilt>
        </div>
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col justify-between gap-5 p-5",
          wide && "md:justify-center md:p-8"
        )}
      >
        <div className="space-y-1.5">
          <h2
            className={cn(
              "text-base leading-snug font-bold text-balance",
              wide && "md:text-2xl md:tracking-tight"
            )}
          >
            {data.name}
          </h2>
          <p className="text-sm text-muted-foreground">{data.issuer}</p>
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <span
              className={cn(
                "flex items-center gap-1 font-medium capitalize",
                isCertificate
                  ? "text-blue-700 dark:text-blue-300"
                  : "text-amber-700 dark:text-amber-300"
              )}
            >
              <Icon size={16} weight="duotone" />
              {data.type}
            </span>
            <span aria-hidden>·</span>
            {data.dateIssued}
          </p>
        </div>

        <a
          href={data.supabaseUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View credential: ${data.name}`}
          className={buttonVariants({
            variant: "outline",
            size: "lg",
            className: "w-fit gap-2 px-3",
          })}
        >
          View Credential
          <ArrowSquareOutIcon size={14} />
        </a>
      </div>
    </article>
  )
}
