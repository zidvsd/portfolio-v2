"use client"

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"

const MAX_DEGREES = 5
const spring = { stiffness: 220, damping: 22 }

/** Leans its child toward the cursor. Mouse only; touch and reduced motion stay flat. */
export default function Tilt({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion()
  const rotateX = useSpring(useMotionValue(0), spring)
  const rotateY = useSpring(useMotionValue(0), spring)

  return (
    <motion.div
      className="h-full"
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={(e) => {
        if (reducedMotion || e.pointerType !== "mouse") return
        const box = e.currentTarget.getBoundingClientRect()
        rotateX.set(
          (0.5 - (e.clientY - box.top) / box.height) * 2 * MAX_DEGREES
        )
        rotateY.set(
          ((e.clientX - box.left) / box.width - 0.5) * 2 * MAX_DEGREES
        )
      }}
      onPointerLeave={() => {
        rotateX.set(0)
        rotateY.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}
