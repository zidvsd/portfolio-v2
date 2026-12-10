"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion } from "motion/react"
import { XIcon } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"

interface ImageLightboxProps {
  src: string
  alt: string
  /** The clickable thumbnail. */
  children: React.ReactNode
  /** Classes for the trigger button wrapping the thumbnail. */
  className?: string
  /** Classes for the enlarged frame (sets its aspect ratio / size / bg). */
  frameClassName?: string
}

// Portaled to <body>: a `position: fixed` overlay rendered inside a transformed
// or filtered ancestor (motion's stagger/blur) gets trapped in that ancestor.
export default function ImageLightbox({
  src,
  alt,
  children,
  className,
  frameClassName = "aspect-video max-w-5xl",
}: ImageLightboxProps) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Enlarge ${alt}`}
        className={cn("cursor-zoom-in", className)}
      >
        {children}
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={alt}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-100 flex cursor-zoom-out items-center justify-center bg-black/90 p-4 backdrop-blur-sm md:p-10"
                onClick={() => setOpen(false)}
              >
                <button
                  type="button"
                  autoFocus
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="absolute top-4 right-4 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 md:top-6 md:right-6"
                >
                  <XIcon size={24} weight="bold" />
                </button>

                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  transition={{ type: "spring", duration: 0.4, bounce: 0.2 }}
                  className={cn(
                    "relative max-h-full w-full overflow-hidden rounded-xl shadow-2xl",
                    frameClassName
                  )}
                >
                  <Image
                    src={src}
                    alt={alt}
                    fill
                    sizes="100vw"
                    className="object-contain"
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
}
