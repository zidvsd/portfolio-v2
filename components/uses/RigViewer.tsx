"use client"

import { Component, useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { useTheme } from "next-themes"
import {
  ArrowCounterClockwiseIcon,
  CaretDownIcon,
  CornersInIcon,
  CornersOutIcon,
  EyeIcon,
  EyeSlashIcon,
  MinusIcon,
  PlusIcon,
  XIcon,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import {
  ALL_PARTS,
  RIG_GROUPS,
  groupOf,
  partInfo,
  useRig,
  type ViewName,
} from "./rig-store"

const Placeholder = () => (
  <div className="size-full animate-pulse bg-muted/50 motion-reduce:animate-none" />
)

// three.js is heavy and browser-only, so it loads after the page is readable.
const RigScene = dynamic(() => import("./RigScene"), {
  ssr: false,
  loading: Placeholder,
})

const Unavailable = () => (
  <p className="flex size-full items-center justify-center p-6 text-center text-sm text-muted-foreground">
    The 3D view needs WebGL, which isn&apos;t available here. The full list is
    below.
  </p>
)

class SceneBoundary extends Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <Unavailable /> : this.props.children
  }
}

const VIEW_BUTTONS: { view: ViewName; label: string }[] = [
  { view: "angle", label: "3/4" },
  { view: "front", label: "Front" },
  { view: "side", label: "Side" },
  { view: "top", label: "Top" },
]

/** Name tag that follows the mouse over a part. */
function HoverLabel({
  stage,
}: {
  stage: React.RefObject<HTMLDivElement | null>
}) {
  const ref = useRef<HTMLDivElement>(null)
  const hovered = useRig((s) => s.hovered)
  // Hovering the parts list highlights the model but needs no tag.
  const [inside, setInside] = useState(false)

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const leave = () => setInside(false)
    const move = (e: PointerEvent) => {
      setInside(true)
      const box = el.getBoundingClientRect()
      const x = e.clientX - box.left
      const y = e.clientY - box.top
      // Flip to the left of the cursor in the right half of the stage.
      const shift = x > box.width / 2 ? "calc(-100% - 12px)" : "12px"
      ref.current!.style.transform = `translate(${x}px, ${y}px) translate(${shift}, 12px)`
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", leave)
    return () => {
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerleave", leave)
    }
  }, [stage])

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-10 rounded-md border border-border bg-popover px-2.5 py-1.5 whitespace-nowrap text-popover-foreground shadow-md transition-opacity",
        hovered && inside ? "opacity-100" : "opacity-0"
      )}
    >
      {hovered && (
        <>
          <p className="text-xs font-medium">{partInfo(hovered).name}</p>
          <p className="text-xs text-muted-foreground">{hovered}</p>
        </>
      )}
    </div>
  )
}

function SelectedCard() {
  const { selected, hidden, select, isolate, setVisible } = useRig()
  if (!selected) return null
  const { name, spec } = partInfo(selected)
  const isolated = hidden.length === ALL_PARTS.length - 1

  return (
    <div className="absolute bottom-3 left-3 z-10 w-64 max-w-[calc(100%-1.5rem)] rounded-md border border-border bg-popover p-3 text-popover-foreground shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{selected}</p>
          <p className="text-sm font-medium">{name}</p>
          {spec && (
            <p className="mt-0.5 font-mono text-xs text-muted-foreground tabular-nums">
              {spec}
            </p>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Clear selection"
          onClick={() => select(null)}
        >
          <XIcon />
        </Button>
      </div>
      <div className="mt-3 flex gap-2">
        <Button
          variant="outline"
          onClick={() =>
            isolated ? setVisible(ALL_PARTS, true) : isolate(selected)
          }
        >
          {isolated ? "Show everything" : "Show only this"}
        </Button>
        <Button variant="outline" onClick={() => setVisible([selected], false)}>
          Hide
        </Button>
      </div>
    </div>
  )
}

function PartsPanel({ onSelect }: { onSelect: () => void }) {
  const { hidden, selected, select, hover, setVisible } = useRig()
  const [open, setOpen] = useState<string[]>([RIG_GROUPS[0].title])

  // Reveal the row of a part that was picked in the scene.
  const [lastSelected, setLastSelected] = useState(selected)
  if (selected !== lastSelected) {
    setLastSelected(selected)
    const title = selected && groupOf(selected).title
    if (title && !open.includes(title)) setOpen([...open, title])
  }

  const visibleCount = ALL_PARTS.length - hidden.length

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {RIG_GROUPS.map(({ title, parts }) => {
          const isOpen = open.includes(title)
          const shown = parts.filter((id) => !hidden.includes(id)).length
          return (
            <div key={title}>
              <div className="flex items-center gap-2 pr-2">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpen(
                      isOpen
                        ? open.filter((t) => t !== title)
                        : [...open, title]
                    )
                  }
                  className="flex h-10 flex-1 cursor-pointer items-center gap-2 rounded-md px-2 text-left text-sm font-medium transition-colors hover:bg-muted"
                >
                  <CaretDownIcon
                    size={12}
                    weight="bold"
                    className={cn(
                      "text-muted-foreground transition-transform",
                      !isOpen && "-rotate-90"
                    )}
                  />
                  {title}
                  <span className="ml-auto text-xs font-normal text-muted-foreground tabular-nums">
                    {shown === parts.length
                      ? parts.length
                      : `${shown} of ${parts.length}`}
                  </span>
                </button>
                <Switch
                  aria-label={`Show ${title}`}
                  checked={shown > 0}
                  onCheckedChange={(on) => setVisible(parts, on)}
                />
              </div>

              {isOpen && (
                <ul className="pb-2">
                  {parts.map((id) => {
                    const isHidden = hidden.includes(id)
                    return (
                      <li
                        key={id}
                        onPointerEnter={() => !isHidden && hover(id)}
                        onPointerLeave={() => hover(null)}
                        className={cn(
                          "flex items-center rounded-md transition-colors hover:bg-muted",
                          selected === id && "bg-muted"
                        )}
                      >
                        <button
                          type="button"
                          aria-pressed={selected === id}
                          onClick={() => {
                            select(selected === id ? null : id)
                            onSelect()
                          }}
                          className={cn(
                            "h-9 min-w-0 flex-1 cursor-pointer truncate pl-7 text-left text-sm",
                            selected === id
                              ? "font-medium"
                              : "text-muted-foreground",
                            isHidden && "line-through opacity-60"
                          )}
                        >
                          {id}
                        </button>
                        <button
                          type="button"
                          aria-label={`${isHidden ? "Show" : "Hide"} ${id}`}
                          onClick={() => setVisible([id], isHidden)}
                          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {isHidden ? (
                            <EyeSlashIcon size={16} />
                          ) : (
                            <EyeIcon size={16} />
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </div>
      <div className="flex h-11 shrink-0 items-center justify-between border-t border-border px-4 text-xs text-muted-foreground">
        <span className="tabular-nums">
          {visibleCount} of {ALL_PARTS.length} visible
        </span>
        <Button
          variant="ghost"
          onClick={() => setVisible(ALL_PARTS, hidden.length > 0)}
        >
          {hidden.length > 0 ? "Show all" : "Hide all"}
        </Button>
      </div>
    </div>
  )
}

export default function RigViewer({ padArt }: { padArt: string | null }) {
  const { resolvedTheme } = useTheme()
  const frame = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [canFullscreen, setCanFullscreen] = useState(false)
  // The theme is unknown on the server, so the scene waits for hydration.
  const [mounted, setMounted] = useState(false)
  const { explode, power, selected } = useRig()
  const { setExplode, setPower, setView, zoom, reset, select } = useRig()

  useEffect(() => {
    setMounted(true)
    // Not available on iPhone.
    setCanFullscreen(document.fullscreenEnabled)
    const sync = () =>
      setFullscreen(document.fullscreenElement === frame.current)
    document.addEventListener("fullscreenchange", sync)
    return () => {
      document.removeEventListener("fullscreenchange", sync)
      // The store outlives the page, so the next visit should start fresh.
      useRig.getState().reset()
    }
  }, [])

  const tools = [
    { label: "Zoom in", icon: PlusIcon, onClick: () => zoom(0.7) },
    { label: "Zoom out", icon: MinusIcon, onClick: () => zoom(1.4) },
    { label: "Reset", icon: ArrowCounterClockwiseIcon, onClick: reset },
    ...(canFullscreen
      ? [
          {
            label: fullscreen ? "Exit full screen" : "Full screen",
            icon: fullscreen ? CornersInIcon : CornersOutIcon,
            onClick: () =>
              void (fullscreen
                ? document.exitFullscreen()
                : frame.current?.requestFullscreen()),
          },
        ]
      : []),
  ]

  return (
    <div className="@container">
      <div
        ref={frame}
        onKeyDown={(e) => {
          if (e.key === "Escape" && selected) select(null)
        }}
        className={cn(
          "grid overflow-hidden bg-background @3xl:grid-cols-[minmax(0,1fr)_15rem]",
          fullscreen
            ? "h-screen grid-rows-[minmax(0,1fr)_40vh] @3xl:grid-rows-1"
            : "rounded-md border border-border shadow-md @3xl:h-[36rem]"
        )}
      >
        <div className="flex min-h-0 min-w-0 flex-col">
          <div
            ref={stage}
            role="group"
            aria-label="3D model of the setup. Use the parts list to select or hide pieces."
            className={cn(
              "relative min-h-0 cursor-grab scroll-mt-20 overflow-hidden active:cursor-grabbing",
              fullscreen ? "flex-1" : "h-88 sm:h-110 @3xl:h-auto @3xl:flex-1"
            )}
          >
            <SceneBoundary>
              {mounted ? (
                <RigScene
                  dark={resolvedTheme === "dark"}
                  padArt={padArt}
                  fullscreen={fullscreen}
                />
              ) : (
                <Placeholder />
              )}
            </SceneBoundary>
            <HoverLabel stage={stage} />
            <SelectedCard />
            <div className="absolute top-3 right-3 z-10 flex gap-1 rounded-md border border-border bg-popover p-1 shadow-md @3xl:flex-col">
              {tools.map(({ label, icon: Icon, onClick }) => (
                <Button
                  key={label}
                  variant="ghost"
                  size="icon-lg"
                  aria-label={label}
                  title={label}
                  onClick={onClick}
                >
                  <Icon />
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border px-4 py-2.5 text-xs font-medium">
            <div className="flex gap-1" role="group" aria-label="Camera angle">
              {VIEW_BUTTONS.map(({ view, label }) => (
                <Button
                  key={view}
                  variant="outline"
                  onClick={() => setView(view)}
                >
                  {label}
                </Button>
              ))}
            </div>
            <label className="flex min-w-48 flex-1 items-center gap-3">
              Explode
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(explode * 100)}
                onChange={(e) => setExplode(Number(e.target.value) / 100)}
                className="h-7 min-w-0 flex-1 cursor-pointer accent-chart-2 scheme-light dark:scheme-dark"
              />
              <span className="w-9 text-right font-mono text-muted-foreground tabular-nums">
                {Math.round(explode * 100)}%
              </span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              Power
              <Switch checked={power} onCheckedChange={setPower} />
            </label>
          </div>
        </div>

        <div className="flex min-h-0 flex-col border-t border-border @3xl:border-t-0 @3xl:border-l">
          <PartsPanel
            // On a phone the model may be scrolled out of view by now.
            onSelect={() =>
              stage.current?.scrollIntoView({
                block: "nearest",
                behavior: "smooth",
              })
            }
          />
        </div>
      </div>
    </div>
  )
}
