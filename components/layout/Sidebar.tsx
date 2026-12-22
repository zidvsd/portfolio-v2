"use client"

import { ArrowRightIcon } from "@phosphor-icons/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import LogoAndAvatar from "../LogoAndAvatar"
import ThemeToggle from "../themes/theme-toggle"
import { cn } from "@/lib/utils"
import { LogoutButton } from "../LogotButton"
import LocalClock from "../LocalClock"
import { isActiveNav, NAV_ITEMS } from "./nav-items"

export default function Sidebar({ switcher }: { switcher: React.ReactNode }) {
  const pathname = usePathname()
  const activeIndex = NAV_ITEMS.findIndex((nav) =>
    isActiveNav(nav.href, pathname)
  )

  return (
    <div className="flex h-full flex-col px-2">
      <div className="space-y-3">
        <LogoAndAvatar />

        <div className="flex items-center justify-center gap-2 self-center">
          <ThemeToggle />
          {switcher}
        </div>
        <hr className="border-border" />
        <nav
          aria-label="Main"
          className="relative flex flex-col gap-2 pb-2"
          style={{ viewTransitionName: "site-nav" }}
        >
          {/* Slides to the active row: rows are h-9 with a gap-2 (2.75rem). */}
          <span
            aria-hidden
            className={cn(
              "absolute inset-x-0 top-0 h-9 rounded-lg bg-neutral-100 transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none dark:bg-neutral-800",
              activeIndex < 0 && "opacity-0"
            )}
            style={{
              transform: `translateY(${Math.max(activeIndex, 0) * 2.75}rem)`,
            }}
          />
          {NAV_ITEMS.map(({ Icon, ...nav }, index) => {
            const isActive = index === activeIndex

            return (
              <Link
                key={nav.href}
                href={nav.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-all",
                  isActive
                    ? "text-foreground"
                    : "text-foreground/70 hover:bg-neutral-100 hover:text-foreground dark:hover:bg-neutral-800"
                )}
              >
                <Icon
                  size={18}
                  weight={isActive ? "bold" : "regular"}
                  className={cn(
                    "hover-utility transition-colors group-hover:scale-110 group-hover:-rotate-30",
                    isActive
                      ? "text-sidebar-primary"
                      : "group-hover:text-sidebar-primary"
                  )}
                />

                <span className="font-medium">{nav.title}</span>

                <ArrowRightIcon
                  size={14}
                  className={cn(
                    "ml-auto transition-all",
                    isActive
                      ? "translate-x-0 text-sidebar-primary opacity-100"
                      : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                  )}
                />
              </Link>
            )
          })}
        </nav>
      </div>
      <hr className="border-border" />
      <div className="mt-4 mb-2 px-3 text-center text-[10px] leading-relaxed text-muted-foreground/60">
        <LocalClock className="mb-2 text-[11px] text-muted-foreground" />
        <p>Copyright © 2026</p>
        <p>Rashid Visda. All rights reserved.</p>
      </div>

      <LogoutButton />
    </div>
  )
}
