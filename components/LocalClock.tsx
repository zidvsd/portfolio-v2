"use client"

import { useEffect, useState } from "react"

const fmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Manila",
  hour: "numeric",
  minute: "2-digit",
})

function mood(hour: number) {
  if (hour < 6) return "probably still debugging"
  if (hour < 9) return "coffee first, code second"
  if (hour < 18) return "heads down, shipping"
  if (hour < 21) return "off the clock, likely gaming"
  return "guitar o'clock"
}

function useManilaTime() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(id)
  }, [])
  if (!now) return null
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila",
      hour: "numeric",
      hourCycle: "h23",
    }).format(now)
  )
  return { time: fmt.format(now), mood: mood(hour) }
}

/** Live local time in Laguna. Renders nothing until mounted (no hydration mismatch). */
export default function LocalClock({ className }: { className?: string }) {
  const t = useManilaTime()
  return (
    <p className={className} aria-live="off">
      {t ? (
        <>
          <span className="font-mono tabular-nums">{t.time}</span> in Laguna
          <span className="text-muted-foreground/70"> · {t.mood}</span>
        </>
      ) : (
        <span className="invisible">0:00 PM in Laguna</span>
      )}
    </p>
  )
}
