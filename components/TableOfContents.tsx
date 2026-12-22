"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

/** Links to the h2s inside `target`, marking the one being read. */
export default function TableOfContents({ target }: { target: string }) {
  const [headings, setHeadings] = useState<{ id: string; text: string }[]>([])
  const [active, setActive] = useState("")

  useEffect(() => {
    const nodes = [
      ...document.querySelectorAll<HTMLElement>(`#${target} h2[id]`),
    ]
    setHeadings(nodes.map((n) => ({ id: n.id, text: n.textContent ?? "" })))

    const observer = new IntersectionObserver(
      () => {
        const line = window.innerHeight * 0.3
        const read = nodes.filter((n) => n.getBoundingClientRect().top <= line)
        setActive(read.at(-1)?.id ?? "")
      },
      // Fires only when a heading crosses a line 30% down the window.
      { rootMargin: "1000000px 0px -70% 0px" }
    )
    nodes.forEach((n) => observer.observe(n))
    return () => observer.disconnect()
  }, [target])

  if (headings.length < 3) return null

  return (
    <nav aria-label="On this page" className="space-y-3 text-sm">
      <h2 className="font-semibold">On this page</h2>
      <ul className="border-l">
        {headings.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              className={cn(
                "-ml-px block border-l py-1 pl-3 leading-snug transition-colors",
                active === id
                  ? "border-chart-2 font-medium text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
