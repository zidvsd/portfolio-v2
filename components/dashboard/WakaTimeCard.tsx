"use client"

import { WakaTimeStats } from "@/lib/types/wakatime"
import WakaTimeIcon from "../icons/WakaTimeIcon"
import { formatDate } from "@/lib/utils"
import StatTile, { StatGrid } from "../ui/stat-title"
import ListTile from "../ui/list-tile"
import InView from "../motion/InView"
import SectionHeader from "./SectionHeader"

interface WakaTimeCardProps {
  weeklyStats: WakaTimeStats
  allTimeStats: WakaTimeStats
}

export default function WakaTimeCard({
  weeklyStats,
  allTimeStats,
}: WakaTimeCardProps) {
  const dailyAvg = weeklyStats?.human_readable_daily_average || "0 hrs 0 mins"
  const totalWeekly = weeklyStats?.human_readable_total || "0 hrs"
  const totalAllTime = allTimeStats?.human_readable_total || "0 hrs"

  const languages =
    weeklyStats?.languages?.filter((l) => l.name !== "Other").slice(0, 4) ?? []

  const editors = weeklyStats?.editors?.slice(0, 2) ?? []

  const endDate = formatDate(allTimeStats?.range?.end_date) || "—"
  const joinedDate = formatDate(allTimeStats?.range?.start_date) || "—"
  const lastUpdate = formatDate(allTimeStats?.modified_at) || "—"

  return (
    <InView className="space-y-6">
      <SectionHeader
        icon={<WakaTimeIcon className="size-6" />}
        title="WakaTime Stats"
        description="Coding activity over the past 7 days."
        note={`Last Update: ${lastUpdate}`}
        href="https://wakatime.com/zidvsd"
        linkLabel="Open WakaTime profile"
      />

      <div className="overflow-hidden rounded-md border bg-border">
        <StatGrid className="rounded-none border-0 md:grid-cols-3">
          <StatTile label="Total This Week" value={totalWeekly} highlight />
          <StatTile label="Average Daily Coding Time" value={dailyAvg} />
          <StatTile label="All-Time Coding" value={totalAllTime} />
          <StatTile label="Best Day" value="March 13, 2026 (4 hrs 49 mins)" />
          <StatTile label="Start Date / Joined WakaTime" value={joinedDate} />
          <StatTile label="End Date" value={endDate} />
        </StatGrid>
        {languages.length + editors.length > 0 && (
          <div className="mt-px grid gap-px md:grid-cols-[2fr_1fr]">
            <ListTile title="Top Languages" items={languages} />
            <ListTile title="Editors" items={editors} />
          </div>
        )}
      </div>
    </InView>
  )
}
