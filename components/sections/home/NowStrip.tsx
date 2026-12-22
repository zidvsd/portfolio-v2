import Image from "next/image"
import Link from "next/link"
import { getLastPlayed, getNowPlaying } from "@/lib/services/spotify"
import SpotifyIcon from "@/components/icons/SpotifyIcon"
import LocalClock from "@/components/LocalClock"
import { cn } from "@/lib/utils"

export async function getSpotify() {
  const [now, last] = await Promise.all([
    getNowPlaying().catch(() => null),
    getLastPlayed().catch(() => null),
  ])
  const playing = Boolean(now?.is_playing && now.item)
  return { playing, track: playing ? now.item : last?.items?.[0]?.track }
}

/** The same track in the shape the monitor in the 3D hero shows. */
export async function getTrack() {
  const { playing, track } = await getSpotify()
  if (!track) return undefined
  return {
    playing,
    name: track.name as string,
    artist: (track.artists?.[0]?.name ?? "") as string,
    cover: (track.album?.images?.[1] ?? track.album?.images?.[0])?.url as
      string | undefined,
  }
}

// Local time and what's on Spotify. Hidden wherever the 3D rig runs (the same
// conditions as HeroRig), because its monitor already shows both.
export default async function NowStrip() {
  const { playing, track } = await getSpotify()

  return (
    <div className="flex flex-col gap-x-6 gap-y-3 text-sm sm:flex-row sm:flex-wrap sm:items-center lg:pointer-fine:motion-safe:hidden">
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
          className="group flex min-w-0 items-center gap-3 text-muted-foreground transition-colors hover:text-foreground"
        >
          {track.album?.images?.[1]?.url ? (
            <Image
              src={track.album.images[1].url}
              alt=""
              width={48}
              height={48}
              className={cn(
                "size-12 shrink-0 rounded-md",
                playing &&
                  "animate-[spin_6s_linear_infinite] rounded-full motion-reduce:animate-none"
              )}
            />
          ) : (
            <SpotifyIcon className="size-4 text-[#1DB954]" />
          )}
          <span className="min-w-0">
            {playing ? "Listening to" : "Last played"}
            <span className="block truncate font-medium text-foreground group-hover:underline group-hover:underline-offset-4">
              {track.name}
            </span>
            <span className="block truncate">
              {track.artists?.map((a: { name: string }) => a.name).join(", ")}
            </span>
          </span>
        </Link>
      )}
    </div>
  )
}
