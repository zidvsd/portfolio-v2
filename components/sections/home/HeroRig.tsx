"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import { cn } from "@/lib/utils"

export type Track = {
  name: string
  artist: string
  playing: boolean
  /** Album art URL. */
  cover?: string
}

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false })

/** A still of the rig that becomes live 3D on desktop. three.js is only
    downloaded once the page is idle and the rig is on screen, and never on
    phones, with reduced motion, or with data saver on. */
export default function HeroRig({ track }: { track?: Track }) {
  const ref = useRef<HTMLDivElement>(null)
  const [load, setLoad] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const capable = matchMedia(
      "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    ).matches
    const { connection } = navigator as { connection?: { saveData?: boolean } }
    if (!capable || connection?.saveData) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      // Safari has no requestIdleCallback
      if ("requestIdleCallback" in window)
        requestIdleCallback(() => setLoad(true), { timeout: 3000 })
      else setTimeout(() => setLoad(true), 1000)
    })
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className="relative aspect-4/3 w-full">
      <Image
        src="/images/rig.png"
        alt="3D model of my setup: a white PC with a glass side panel, a monitor, and a white 65% keyboard"
        fill
        sizes="(min-width: 480px) 448px, 100vw"
        loading="eager"
        className={cn(
          "object-contain transition-opacity duration-500",
          ready && "opacity-0"
        )}
      />
      {load && <HeroScene track={track} onReady={() => setReady(true)} />}
    </div>
  )
}
