import { getAchievements } from "@/lib/services/queries"
import AchievementList from "@/components/AchievementsList"
import { Achievement } from "@/lib/types/achievement"

export default async function AchievementSection() {
  const achievements = await getAchievements()

  // dateIssued is text like "April 2026", so the database can't sort it by date.
  const newestFirst = achievements.toSorted(
    (a: Achievement, b: Achievement) =>
      Date.parse(b.dateIssued) - Date.parse(a.dateIssued)
  )

  return <AchievementList initialData={newestFirst} />
}
