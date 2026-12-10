import Image from "next/image"
import Link from "next/link"
import { getLastPlayed, getNowPlaying } from "@/lib/services/spotify"
import SpotifyIcon from "@/components/icons/SpotifyIcon"
import LocalClock from "@/components/LocalClock"
import { cn } from "@/lib/utils"

// One quiet line of real, live context: local time + what's on Spotify.
export default async function NowStrip() {
  const [now, last] = await Promise.all([
    getNowPlaying().catch(() => null),
    getLastPlayed().catch(() => null),
  ])

  const playing = now?.is_playing && now.item
  const track = playing ? now.item : last?.items?.[0]?.track

  return (
    <div className="flex flex-col gap-x-6 gap-y-2 text-sm sm:flex-row sm:flex-wrap sm:items-center">
      <div className="flex items-center gap-2">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
        </span>
        <LocalClock />
      </div>

      {track && (
        <Link
          href={track.external_urls?.spotify ?? "/dashboard"}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-w-0 items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
        >
          {track.album?.images?.[2]?.url ? (
            <Image
              src={track.album.images[2].url}
              alt=""
              width={20}
              height={20}
              className={cn(
                "size-5 rounded-sm",
                playing &&
                  "animate-[spin_6s_linear_infinite] rounded-full motion-reduce:animate-none"
              )}
            />
          ) : (
            <SpotifyIcon className="size-4 text-[#1DB954]" />
          )}
          <span className="truncate">
            {playing ? "Listening to " : "Last played "}
            <span className="font-medium text-foreground group-hover:underline group-hover:underline-offset-4">
              {track.name}
            </span>
            {" by "}
            {track.artists?.map((a: { name: string }) => a.name).join(", ")}
          </span>
        </Link>
      )}
    </div>
  )
}
