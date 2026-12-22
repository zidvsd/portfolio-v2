import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"
import { USES } from "@/lib/constants/uses"
import { cn } from "@/lib/utils"
import Image from "next/image"
import ImageLightbox from "@/components/ImageLightbox"
import RigViewer from "@/components/uses/RigViewer"
import fs from "node:fs"
import path from "node:path"

// Photo convention: public/uses/<label-slug>.png (e.g. "Boot drive" -> boot-drive.png).
// Checked at build/render time, so dropping in a new file is all it takes.
function photo(label: string) {
  const file = `${label.toLowerCase().replace(/\s+/g, "-")}.png`
  return fs.existsSync(path.join(process.cwd(), "public/uses", file))
    ? `/uses/${file}`
    : null
}
const groupHasPhotos = (items: { label: string }[]) =>
  items.some((i) => photo(i.label))

export const metadata: Metadata = pageMetadata({
  title: "Uses: PC Build, Desk Setup & Dev Tools",
  description:
    "The PC build, peripherals, and editor setup Rashid Visda uses to write code every day.",
  path: "/uses",
})

export default function UsesPage() {
  return (
    <div className="space-y-10 pb-8">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Uses</h1>
        <p className="max-w-[65ch] text-muted-foreground">
          Every line on this site was written on an all-white Ryzen 5 5600 build
          with an RX 580 inside, typed on a hall-effect ND63 Pro and checked on
          a 240&nbsp;Hz panel. Here&apos;s the full list.
        </p>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-lg font-semibold tracking-tight">
            Take it apart
          </h2>
          <p className="text-sm text-muted-foreground">
            Drag to spin it, click a part to zoom in. Modeled by hand, so the
            layout is approximate.
          </p>
        </div>
        {/* Optional: the pad's artwork, cropped to 490 x 420, for the 3D model. */}
        <RigViewer padArt={photo("Mousepad art")} />
      </section>

      {USES.map((group, g) => (
        <section
          key={group.title}
          className="animate-fade-up space-y-3"
          style={{ "--i": g } as React.CSSProperties}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="text-lg font-semibold tracking-tight">
              {group.title}
            </h2>
            {group.note && (
              <p className="text-sm text-muted-foreground">{group.note}</p>
            )}
          </div>

          <dl className="border-t border-border">
            {group.items.map((item) => {
              const img = photo(item.label)
              return (
                <div
                  key={item.label}
                  className="group flex items-center gap-4 border-b border-dashed border-border px-1 py-3 transition-colors hover:bg-muted/50"
                >
                  {groupHasPhotos(group.items) && (
                    <div
                      className={cn(
                        "relative size-14 shrink-0 overflow-hidden rounded-md ring-1 ring-border sm:size-16",
                        img ? "bg-white" : "bg-muted"
                      )}
                    >
                      {img && (
                        <ImageLightbox
                          src={img}
                          alt={item.name}
                          className="absolute inset-0"
                          frameClassName="aspect-square max-w-[min(90vw,80vh)] bg-white"
                        >
                          <Image
                            src={img}
                            alt=""
                            fill
                            sizes="64px"
                            className="object-contain p-1 transition-transform duration-300 ease-out group-hover:scale-110"
                          />
                        </ImageLightbox>
                      )}
                    </div>
                  )}
                  <div className="grid min-w-0 flex-1 grid-cols-[6rem_1fr] gap-x-4 gap-y-0.5 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline">
                    <dt className="text-sm text-muted-foreground">
                      {item.label}
                    </dt>
                    <dd
                      className={cn(
                        "font-medium",
                        item.todo &&
                          "font-normal text-muted-foreground/60 italic"
                      )}
                    >
                      {item.todo ? "Not listed yet" : item.name}
                    </dd>
                    {item.spec && (
                      <dd className="col-start-2 font-mono text-xs text-muted-foreground tabular-nums sm:col-start-3 sm:text-right">
                        {item.spec}
                      </dd>
                    )}
                  </div>
                </div>
              )
            })}
          </dl>
        </section>
      ))}
    </div>
  )
}
