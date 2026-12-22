import {
  BrowserIcon,
  SidebarSimpleIcon,
  SquareHalfBottomIcon,
} from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import type { NavLayout } from "./NavShell"

const OPTIONS = [
  { value: "side", label: "Sidebar", Icon: SidebarSimpleIcon },
  { value: "top", label: "Top bar", Icon: BrowserIcon },
  { value: "dock", label: "Dock", Icon: SquareHalfBottomIcon },
] as const

export default function LayoutSwitcher({
  layout,
  onChange,
}: {
  layout: NavLayout
  onChange: (layout: NavLayout) => void
}) {
  return (
    <div
      id="nav-layout"
      role="group"
      aria-label="Navigation layout"
      className="flex h-9 items-center rounded-full border border-border bg-muted/50 p-1"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const isActive = value === layout
        return (
          <button
            key={value}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={isActive}
            onClick={() => onChange(value)}
            className={cn(
              "flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors",
              isActive
                ? "bg-background text-primary shadow-md"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon size={16} weight={isActive ? "fill" : "regular"} />
          </button>
        )
      })}
    </div>
  )
}
