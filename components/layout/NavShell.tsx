"use client"

import { useState } from "react"
import { flushSync } from "react-dom"
import { cn } from "@/lib/utils"
import LogoAndAvatar from "../LogoAndAvatar"
import ThemeToggle from "../themes/theme-toggle"
import Dock from "./Dock"
import LayoutSwitcher from "./LayoutSwitcher"
import MobileMenuDrawer from "./MobileMenuDrawer"
import Sidebar from "./Sidebar"
import TopNav from "./TopNav"

export type NavLayout = "side" | "top" | "dock"

/** Page frame. The nav layouts only differ from `lg` up; below that everyone
    gets the header and menu drawer. */
export default function NavShell({
  initialLayout,
  user,
  children,
}: {
  initialLayout: NavLayout
  user: any
  children: React.ReactNode
}) {
  const [layout, setLayout] = useState(initialLayout)

  const changeLayout = (next: NavLayout) => {
    if (next === layout) return
    // Read by MainLayout, so the next visit is server-rendered in this layout.
    document.cookie = `nav-layout=${next}; path=/; max-age=31536000; samesite=lax`

    const apply = () => {
      flushSync(() => setLayout(next))
      // The switcher remounts in its new spot; keep keyboard users on it.
      document
        .querySelector<HTMLElement>("#nav-layout [aria-pressed=true]")
        ?.focus({ preventScroll: true })
    }

    if (
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      apply()
    else document.startViewTransition(apply)
  }

  const switcher = <LayoutSwitcher layout={layout} onChange={changeLayout} />

  return (
    <>
      {layout !== "side" && (
        <TopNav showLinks={layout === "top"} switcher={switcher} />
      )}

      <div
        className={cn(
          "relative min-h-screen w-full lg:container lg:mx-auto",
          layout === "side" && "lg:grid lg:grid-cols-[280px_1fr]"
        )}
      >
        {layout === "side" && (
          <aside className="sticky top-0 hidden h-screen p-6 lg:block">
            <Sidebar switcher={switcher} />
          </aside>
        )}

        {/* Header - Mobile/Tablet Only */}
        <header className="sticky top-0 z-40 flex items-center justify-between border-b bg-background/85 px-4 py-3 backdrop-blur-md md:px-6 lg:hidden">
          <LogoAndAvatar />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <MobileMenuDrawer user={user} />
          </div>
        </header>

        {/* max-w-5xl matches the content width beside the sidebar, so pages
            look the same in every layout. */}
        <main
          className={cn(
            "flex w-full min-w-0 flex-1 flex-col px-4 py-6 md:px-6 lg:px-8",
            layout !== "side" && "lg:mx-auto lg:max-w-5xl",
            layout === "dock" && "lg:pb-32"
          )}
        >
          {children}
        </main>
      </div>

      {layout === "dock" && <Dock />}
    </>
  )
}
