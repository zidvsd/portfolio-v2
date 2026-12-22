"use client"

import { useState } from "react"
import AchievementCard from "./AchievementCard"
import { Button } from "./ui/button"
import { Achievement } from "@/lib/types/achievement"
import StaggerWrapper from "./motion/StaggerWrapper"
import { StaggerItem } from "./motion/StaggerItem"

type FilterType = "all" | "certificate" | "badge"

const FILTERS: { value: FilterType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "certificate", label: "Certificates" },
  { value: "badge", label: "Badges" },
]

interface AchievementListProps {
  initialData: Achievement[]
}

export default function AchievementList({ initialData }: AchievementListProps) {
  const [filter, setFilter] = useState<FilterType>("all")

  const filtered = initialData.filter((item) =>
    filter === "all" ? true : item.type === filter
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map(({ value, label }) => (
            <Button
              key={value}
              variant={filter === value ? "default" : "ghost"}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              size="lg"
              className="px-4"
            >
              {label}
            </Button>
          ))}
        </div>

        <p className="text-sm text-muted-foreground">
          Showing{" "}
          <span className="font-medium text-foreground">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "result" : "results"}
        </p>
      </div>
      <StaggerWrapper
        key={filter}
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        {filtered.map((achievement, i) => {
          // An odd count would leave a hole, so the newest one spans the row.
          const wide = i === 0 && filtered.length % 2 === 1
          return (
            <StaggerItem
              key={achievement._id}
              className={wide ? "md:col-span-2" : undefined}
            >
              <AchievementCard data={achievement} wide={wide} />
            </StaggerItem>
          )
        })}
      </StaggerWrapper>
      {filtered.length === 0 && (
        <div className="rounded-xl border border-dashed border-border py-20 text-center">
          <p className="text-muted-foreground">
            No achievements found in this category.
          </p>
        </div>
      )}
    </div>
  )
}
