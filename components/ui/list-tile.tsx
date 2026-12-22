"use client"

import { motion } from "motion/react"

export default function ListTile({
  title,
  items,
}: {
  title: string
  items: { name: string; percent: number }[]
}) {
  return (
    <div className="space-y-4 bg-background p-4">
      <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>
      <ul className="space-y-4">
        {items.map((item, i) => (
          // The row is watched, not the bar: a bar scaled to 0 has no area to see.
          <motion.li
            key={item.name}
            initial="empty"
            whileInView="full"
            viewport={{ once: true }}
            className="space-y-1.5"
          >
            <div className="flex justify-between text-sm font-medium">
              <span>{item.name}</span>
              <span className="text-muted-foreground tabular-nums">
                {item.percent}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <motion.div
                variants={{ empty: { scaleX: 0 }, full: { scaleX: 1 } }}
                transition={{
                  duration: 0.9,
                  delay: i * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="h-full origin-left rounded-full bg-chart-2"
                style={{ width: `${item.percent}%` }}
              />
            </div>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
