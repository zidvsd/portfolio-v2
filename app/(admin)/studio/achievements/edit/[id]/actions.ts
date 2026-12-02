"use server"

import { getAdminAchievementById } from "@/lib/services/queries"

export async function fetchAchievementForEdit(achievementId: string) {
  return await getAdminAchievementById(achievementId)
}
