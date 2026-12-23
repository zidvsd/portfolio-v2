import { unstable_cache } from "next/cache"

async function fetchWakaTime(endpoint: string) {
  const token = process.env.WAKATIME_ACCESS_TOKEN

  if (!token) throw new Error("Missing WAKATIME_ACCESS_TOKEN")

  const res = await fetch(
    `https://api.wakatime.com/api/v1/users/current/${endpoint}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!res.ok) {
    throw new Error(`${endpoint}: ${res.status} ${await res.text()}`)
  }

  const json = await res.json()
  return json.data ?? null
}

// Failures throw inside the cache and are caught out here. Returning null from
// inside would cache one bad response for the whole revalidate window.
function orNull(error: unknown) {
  console.error("WakaTime request failed:", error)
  return null
}

export function getWakaTimeAllTime() {
  return unstable_cache(
    () => fetchWakaTime("all_time_since_today"),
    ["waka-all-time-v2"],
    { revalidate: 86400 }
  )().catch(orNull)
}

export function getWakaTimeWeeklyStats() {
  return unstable_cache(
    () => fetchWakaTime("stats/last_7_days"),
    ["waka-weekly-stats-v2"],
    { revalidate: 60 }
  )().catch(orNull)
}
