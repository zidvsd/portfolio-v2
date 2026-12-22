"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import LocalClock from "../LocalClock"
import LogoAndAvatar from "../LogoAndAvatar"
import { LogoutButton } from "../LogotButton"
import ThemeToggle from "../themes/theme-toggle"
import { isActiveNav, NAV_ITEMS } from "./nav-items"

/** Desktop bar. In the dock layout it drops the links and acts as a menu bar. */
export default function TopNav({
  showLinks,
  switcher,
}: {
  showLinks: boolean
  switcher: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 hidden border-b bg-background/85 backdrop-blur-md lg:block">
      <div className="container flex h-16 items-center justify-between gap-4">
        <LogoAndAvatar compact hideName={showLinks} />

        {showLinks && (
          <nav
            aria-label="Main"
            className="flex items-center"
            style={{ viewTransitionName: "site-nav" }}
          >
            {NAV_ITEMS.map(({ href, title }) => {
              const isActive = isActiveNav(href, pathname)
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative rounded-lg px-2.5 py-2 text-sm font-medium transition-colors xl:px-3",
                    "after:absolute after:inset-x-2.5 after:bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-sidebar-primary after:transition-transform after:duration-300 after:ease-out xl:after:inset-x-3",
                    isActive
                      ? "text-foreground after:scale-x-100"
                      : "text-muted-foreground after:scale-x-0 hover:text-foreground hover:after:scale-x-100"
                  )}
                >
                  {title}
                </Link>
              )
            })}
          </nav>
        )}

        <div className="flex items-center gap-2">
          {!showLinks && (
            <LocalClock className="mr-2 text-xs text-muted-foreground" />
          )}
          {switcher}
          <ThemeToggle />
          <div className="[&_span]:max-xl:sr-only">
            <LogoutButton />
          </div>
        </div>
      </div>
    </header>
  )
}
