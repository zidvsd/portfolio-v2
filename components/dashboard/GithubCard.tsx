import GithubIcon from "../icons/GithubIcon"
import {
  PushPinIcon,
  FolderIcon,
  CalendarIcon,
  UserPlusIcon,
  UsersIcon,
  GitForkIcon,
} from "@phosphor-icons/react/dist/ssr"
import { GithubContributionsCard } from "./GithubContributionsCard"
import {
  getGithubActivity,
  getGithubStats,
  getPinnedRepos,
} from "@/lib/services/github"
import StatTile, { StatGrid } from "../ui/stat-title"
import { PinnedRepoCard } from "./GithubRepoCard"
import { GitHubPinnedRepo } from "@/lib/types/github"
import { StaggerItem } from "../motion/StaggerItem"
import StaggerWrapper from "../motion/StaggerWrapper"
import SectionHeader from "./SectionHeader"

export default async function GithubCard() {
  const [githubData, githubStats, pinnedRepos] = await Promise.all([
    getGithubActivity(),
    getGithubStats(),
    getPinnedRepos(),
  ])
  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<GithubIcon className="size-6" />}
        title="Github Activity"
        description="Open source contributions, repositories, and coding activity over the past year."
        href="https://github.com/zidvsd"
        linkLabel="Open GitHub profile"
      />

      <GithubContributionsCard weeks={githubData.contributions} />

      <StatGrid className="md:grid-cols-5">
        <StatTile
          label="Contributions"
          value={githubData.totalContributions || "0"}
          icon={<GitForkIcon size={18} weight="duotone" />}
          className="col-span-2 md:col-span-1"
          highlight
        />
        <StatTile
          label="Joined at"
          value={githubStats.member_since}
          icon={<CalendarIcon size={18} weight="duotone" />}
        />
        <StatTile
          label="Repos"
          value={githubStats.total_repos.toString()}
          icon={<FolderIcon size={18} weight="duotone" />}
        />
        <StatTile
          label="Following"
          value={githubStats.following}
          icon={<UserPlusIcon size={18} weight="duotone" />}
        />
        <StatTile
          label="Followers"
          value={githubStats.followers}
          icon={<UsersIcon size={18} weight="duotone" />}
        />
      </StatGrid>

      <div className="space-y-4">
        <h3 className="flex items-center gap-2 font-semibold tracking-tight">
          <PushPinIcon className="size-5 text-muted-foreground" />
          Pinned Repositories
        </h3>
        <StaggerWrapper className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {pinnedRepos.map((repo: GitHubPinnedRepo, index: number) => (
            <StaggerItem key={`${index}-${repo.repo}`}>
              <PinnedRepoCard
                author="zidvsd"
                repo={repo.repo}
                description={repo.description}
                language={repo.language}
                languageColor={repo.languageColor}
                stars={repo.stars}
                forks={repo.forks}
                link={repo.link}
              />
            </StaggerItem>
          ))}
        </StaggerWrapper>
      </div>
    </div>
  )
}
