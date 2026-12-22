import { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Ruled grid for a set of StatTiles. Set the column count with `className`. */
export function StatGrid({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border",
        className
      )}
    >
      {children}
    </dl>
  )
}

export default function StatTile({
  label,
  value,
  icon,
  highlight = false,
  className,
}: {
  label: string
  value: string
  icon?: ReactNode
  highlight?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-2 bg-background p-4",
        className
      )}
    >
      <dt className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
        {label}
        {icon}
      </dt>
      <dd
        className={cn(
          "text-lg leading-snug font-semibold tabular-nums",
          highlight && "text-primary"
        )}
      >
        {value}
      </dd>
    </div>
  )
}
