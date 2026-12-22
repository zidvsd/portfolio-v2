import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/ssr"
import { buttonVariants } from "../ui/button"

interface SectionHeaderProps {
  icon: React.ReactNode
  title: string
  description: string
  href: string
  linkLabel: string
  note?: string
}

export default function SectionHeader({
  icon,
  title,
  description,
  href,
  linkLabel,
  note,
}: SectionHeaderProps) {
  return (
    <header className="flex items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-card">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-lg leading-snug font-semibold tracking-tight">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">
          {description}
          {note && <span className="block sm:inline sm:pl-1">{note}</span>}
        </p>
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={linkLabel}
        className={buttonVariants({
          variant: "ghost",
          size: "icon-lg",
          className: "size-10 text-muted-foreground",
        })}
      >
        <ArrowSquareOutIcon className="size-5" />
      </a>
    </header>
  )
}
