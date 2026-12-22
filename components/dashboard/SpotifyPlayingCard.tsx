import Image from "next/image"
import { getSpotify } from "@/components/sections/home/NowStrip"
import { cn } from "@/lib/utils"

/** The current track as a record: it slides out of its sleeve and spins while playing. */
export default async function SpotifyPlayingCard() {
  const { playing, track } = await getSpotify()
  const cover = track?.album?.images?.[1]?.url ?? track?.album?.images?.[0]?.url
  if (!cover) return null

  return (
    <a
      href={track.external_urls?.spotify}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-4 rounded-md border bg-card/30 p-4 transition-colors hover:bg-muted/50 sm:p-6"
    >
      <span className="relative mr-10 size-24 shrink-0 sm:mr-14 sm:size-32">
        <span
          className={cn(
            "absolute inset-1 transition-transform duration-300 ease-out",
            playing
              ? "translate-x-9 sm:translate-x-12"
              : "translate-x-4 group-hover:translate-x-9 sm:group-hover:translate-x-12"
          )}
        >
          <span
            className={cn(
              "flex size-full items-center justify-center rounded-full bg-[repeating-radial-gradient(circle,#18181b_0_2px,#2a2a2e_2px_3px)] ring-1 ring-black/40",
              playing &&
                "animate-[spin_4s_linear_infinite] motion-reduce:animate-none"
            )}
          >
            <Image
              src={cover}
              alt=""
              width={48}
              height={48}
              className="size-1/3 rounded-full"
            />
          </span>
        </span>
        <Image
          src={cover}
          alt=""
          fill
          sizes="128px"
          className="rounded-md object-cover shadow-md"
        />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted-foreground">
          {playing ? "Listening to" : "Last played"}
        </span>
        <span className="line-clamp-2 text-lg leading-snug font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4 sm:text-xl">
          {track.name}
        </span>
        <span className="block truncate text-sm text-muted-foreground">
          {track.artists?.map((a: { name: string }) => a.name).join(", ")}
        </span>
      </span>
    </a>
  )
}
