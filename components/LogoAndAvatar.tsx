import Link from "next/link"
import { cn } from "@/lib/utils"
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar"

/** Stacks with a large avatar from `lg` up (sidebar); `compact` keeps it one row. */
export default function LogoAndAvatar({
  compact = false,
  hideName = false,
}: {
  compact?: boolean
  /** Drops the name between `lg` and `xl`, where the top bar is tight. */
  hideName?: boolean
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-row items-center gap-3",
        !compact && "lg:flex-col lg:gap-1"
      )}
    >
      {/* Avatar */}
      <Avatar className={cn("size-10 border", !compact && "lg:size-24")}>
        <AvatarImage src="/images/profile-picture.jpg" alt="Rashid Visda" />
        <AvatarFallback>RV</AvatarFallback>
      </Avatar>

      {/* Name */}
      <Link
        href="/"
        className={cn(
          "text-lg font-semibold tracking-tight transition hover:opacity-80",
          !compact && "lg:text-xl",
          hideName && "max-xl:sr-only"
        )}
      >
        Rashid Visda
      </Link>

      {/* Username */}
      {!compact && (
        <Link
          href="/"
          className="hidden text-sm font-semibold tracking-tight text-muted-foreground transition hover:opacity-80 lg:block"
        >
          @zidvsd
        </Link>
      )}
    </div>
  )
}
