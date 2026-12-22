import { CodewarsProfile } from "@/lib/types/codewars"
import StatTile, { StatGrid } from "../ui/stat-title"
import {
  TrophyIcon,
  FireIcon,
  RankingIcon,
  TrendUpIcon,
} from "@phosphor-icons/react/dist/ssr"
import CodewarsIcon from "../icons/CodewarsIcon"
import { Badge } from "../ui/badge"
import InView from "../motion/InView"
import SectionHeader from "./SectionHeader"

interface CodewarsCardProps {
  codewarsData: CodewarsProfile
}

export default function CodewarsCard({ codewarsData }: CodewarsCardProps) {
  return (
    <InView className="space-y-6">
      <SectionHeader
        icon={<CodewarsIcon className="size-8 text-red-700" />}
        title="Codewars Activity"
        description="Algorithmic challenges and rank progression on Codewars."
        href={`https://www.codewars.com/users/${codewarsData.username}`}
        linkLabel="Open Codewars profile"
      />

      <StatGrid className="md:grid-cols-4">
        <StatTile
          label="Overall Rank"
          value={codewarsData.ranks?.overall?.name || "N/A"}
          icon={<TrophyIcon size={18} weight="duotone" />}
          highlight
        />
        <StatTile
          label="Honor"
          value={codewarsData.honor?.toLocaleString() || "0"}
          icon={<FireIcon size={18} weight="duotone" />}
        />
        <StatTile
          label="Leaderboard"
          value={
            codewarsData.leaderboardPosition
              ? `#${codewarsData.leaderboardPosition.toLocaleString()}`
              : "—"
          }
          icon={<RankingIcon size={18} weight="duotone" />}
        />
        <StatTile
          label="Score"
          value={codewarsData.ranks?.overall?.score?.toLocaleString() || "0"}
          icon={<TrendUpIcon size={18} weight="duotone" />}
        />
      </StatGrid>

      {codewarsData.skills?.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="mr-2 text-sm text-muted-foreground">Top Skills</h3>
          {codewarsData.skills.map((skill) => (
            <Badge key={skill} variant="secondary">
              {skill}
            </Badge>
          ))}
        </div>
      )}
    </InView>
  )
}
