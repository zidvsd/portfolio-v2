import SpotifyIcon from "../icons/SpotifyIcon"
import SpotifyPlayingCard from "./SpotifyPlayingCard"
import { getUserPlaylist } from "@/lib/services/spotify"
import { SpotifyPlaylistCarousel } from "./SpotifyPlaylistCarousel"
import InView from "../motion/InView"
import SectionHeader from "./SectionHeader"

// Public on Spotify, but left off the site.
const HIDDEN_PLAYLISTS = ["7979UJyfL1Apcs9mJjp3we"]

export default async function SpotifyCard() {
  const playlistsRes = await getUserPlaylist()
  const spotifyPlaylists =
    playlistsRes?.items?.filter(
      (p: any) => p.public === true && !HIDDEN_PLAYLISTS.includes(p.id)
    ) || []

  return (
    <InView className="space-y-6">
      <SectionHeader
        icon={<SpotifyIcon className="size-6 text-[#1DB954]" />}
        title="Listening Activity"
        description="Playlists & real-time listening stats via Last.fm"
        href="https://open.spotify.com"
        linkLabel="Open Spotify"
      />

      <SpotifyPlayingCard />
      <SpotifyPlaylistCarousel playlists={spotifyPlaylists} />
    </InView>
  )
}
