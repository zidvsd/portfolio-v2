"use client"

import { useRef } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"
import { cn } from "@/lib/utils"
import { isActiveNav, NAV_ITEMS } from "./nav-items"

const TILE = 44
const GAP = 8
const PADDING = 8
const REACH = 120 // px from the cursor where magnification fades out
const GROWTH = 0.5 // extra scale directly under the cursor
const WIDTH = NAV_ITEMS.length * (TILE + GAP) - GAP + PADDING * 2

const centerOf = (index: number) => PADDING + index * (TILE + GAP) + TILE / 2

/** Extra scale of a tile whose center is `d` px from the cursor. */
const growth = (d: number) =>
  Math.abs(d) < REACH ? GROWTH * Math.cos((Math.PI * d) / (2 * REACH)) ** 2 : 0

/** Integral of `growth`: how far a tile must slide to make room for the
    magnified ones between it and the cursor. Lets the whole effect run on
    transforms, with no layout per frame. */
const push = (d: number) => {
  const c = Math.max(-REACH, Math.min(REACH, d))
  return (
    GROWTH * (c / 2 + (REACH / (2 * Math.PI)) * Math.sin((Math.PI * c) / REACH))
  )
}

export default function Dock() {
  const pathname = usePathname()
  const reducedMotion = useReducedMotion()
  const ref = useRef<HTMLUListElement>(null)
  const cursor = useMotionValue(0)
  const strength = useSpring(0, { stiffness: 320, damping: 32 })

  const backdropX = useTransform(() => {
    const left = push(PADDING - cursor.get())
    const right = push(WIDTH - PADDING - cursor.get())
    return ((left + right) / 2) * strength.get()
  })
  const backdropScale = useTransform(() => {
    const left = push(PADDING - cursor.get())
    const right = push(WIDTH - PADDING - cursor.get())
    return 1 + ((right - left) / WIDTH) * strength.get()
  })

  return (
    <nav
      aria-label="Main"
      className="fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 lg:block"
      style={{ viewTransitionName: "site-nav" }}
    >
      <motion.div
        aria-hidden
        style={{ x: backdropX, scaleX: backdropScale }}
        className="absolute inset-0 rounded-2xl border bg-background/85 shadow-xl backdrop-blur-md"
      />
      <ul
        ref={ref}
        onPointerMove={(e) => {
          if (reducedMotion || e.pointerType !== "mouse") return
          cursor.set(e.clientX - ref.current!.getBoundingClientRect().left)
          strength.set(1)
        }}
        onPointerLeave={() => strength.set(0)}
        className="relative flex"
        style={{ gap: GAP, padding: PADDING }}
      >
        {NAV_ITEMS.map((item, index) => (
          <DockItem
            key={item.href}
            {...item}
            index={index}
            isActive={isActiveNav(item.href, pathname)}
            cursor={cursor}
            strength={strength}
          />
        ))}
      </ul>
    </nav>
  )
}

function DockItem({
  href,
  title,
  Icon,
  index,
  isActive,
  cursor,
  strength,
}: (typeof NAV_ITEMS)[number] & {
  index: number
  isActive: boolean
  cursor: MotionValue<number>
  strength: MotionValue<number>
}) {
  const x = useTransform(
    () => push(centerOf(index) - cursor.get()) * strength.get()
  )
  const scale = useTransform(
    () => 1 + growth(centerOf(index) - cursor.get()) * strength.get()
  )

  return (
    <motion.li style={{ x }}>
      <Link
        href={href}
        aria-current={isActive ? "page" : undefined}
        className="group relative block rounded-xl"
        style={{ width: TILE, height: TILE }}
      >
        <motion.span
          style={{ scale, originY: 1 }}
          className={cn(
            "flex size-full items-center justify-center rounded-xl border transition-colors",
            isActive
              ? "border-transparent bg-primary text-primary-foreground"
              : "bg-muted text-foreground/70 group-hover:text-foreground"
          )}
        >
          <Icon size={22} weight="duotone" />
        </motion.span>
        <span className="pointer-events-none absolute bottom-full left-1/2 mb-8 -translate-x-1/2 translate-y-1 rounded-md border bg-popover px-2 py-1 text-xs font-medium text-popover-foreground opacity-0 shadow-md transition-[opacity,transform] duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          {title}
        </span>
      </Link>
    </motion.li>
  )
}
