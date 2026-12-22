"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { getImageProps } from "next/image"
import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber"
import * as THREE from "three"
import {
  Case,
  Cooler,
  Gpu,
  Keyboard,
  Light,
  Memory,
  Monitor,
  Motherboard,
  Mount,
  Mouse,
} from "@/components/uses/rig-models"
import type { Track } from "./HeroRig"

const SCALE = 0.01 // models are in millimetres
const TARGET = new THREE.Vector3(0.12, 2.1, 0)
const DISTANCE = 17
const YAW = -0.5
const PITCH = 0.3

/** Orbits the camera slightly toward the cursor. Moving the camera rather than
    the rig keeps the shadows still, so they only have to be drawn once. */
function CameraDrift({
  pointer,
  onReady,
}: {
  pointer: React.RefObject<{ x: number; y: number }>
  onReady: () => void
}) {
  const angle = useRef({ yaw: YAW, pitch: PITCH })
  const started = useRef(false)

  useFrame(({ camera, invalidate }, delta) => {
    const yaw = YAW - pointer.current.x * 0.22
    const pitch = PITCH + pointer.current.y * 0.1
    const a = angle.current
    const ease = 1 - Math.exp(-5 * Math.min(delta, 0.05))
    a.yaw += (yaw - a.yaw) * ease
    a.pitch += (pitch - a.pitch) * ease

    camera.position
      .setFromSphericalCoords(DISTANCE, Math.PI / 2 - a.pitch, a.yaw)
      .add(TARGET)
    camera.lookAt(TARGET)

    if (Math.abs(yaw - a.yaw) + Math.abs(pitch - a.pitch) > 0.001) invalidate()
    if (!started.current) {
      started.current = true
      requestAnimationFrame(onReady)
    }
  })
  return null
}

/** Compiles shaders in the background. Rendering before
    they're done would block the page for up to a second. */
function Prepare({ onCompiled }: { onCompiled: (state: RootState) => void }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const get = useThree((s) => s.get)
  useEffect(() => {
    // Reading shader logs forces the same wait in production.
    gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production"

    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true

    let active = true
    void gl.compileAsync(scene, camera).then(() => active && onCompiled(get()))
    return () => {
      active = false
    }
  }, [gl, scene, camera, get, onCompiled])
  return null
}

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Manila",
  hour: "numeric",
  minute: "2-digit",
})

/** Splits text into at most `max` lines that fit `width`, ending in … if cut. */
function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
  max: number
) {
  const fits = (s: string) => ctx.measureText(s).width <= width
  const lines: string[] = []
  let rest = text
  while (rest && lines.length < max) {
    if (fits(rest)) return [...lines, rest]
    let end = rest.length
    const last = lines.length === max - 1
    while (end > 1 && !fits(rest.slice(0, end).trimEnd() + (last ? "…" : "")))
      end--
    if (last) return [...lines, `${rest.slice(0, end).trimEnd()}…`]
    // Break between words when there is one to break at.
    const space = rest.lastIndexOf(" ", end)
    if (space > 0) end = space
    lines.push(rest.slice(0, end).trimEnd())
    rest = rest.slice(end).trimStart()
  }
  return lines
}

/** The album art, loaded through the image optimizer so it's same-origin:
    WebGL refuses textures drawn from another site. */
function useCover(src?: string) {
  const [cover, setCover] = useState<HTMLImageElement | null>(null)
  useEffect(() => {
    setCover(null)
    if (!src) return
    let active = true
    const image = new Image()
    image.src = getImageProps({
      src,
      alt: "",
      width: 300,
      height: 300,
    }).props.src
    image.decode().then(
      () => active && setCover(image),
      () => {} // no art: the screen keeps its text-only layout
    )
    return () => {
      active = false
    }
  }, [src])
  return cover
}

/** What's really happening right now, over the editor on the monitor. */
function LiveScreen({ track, redraw }: { track?: Track; redraw: () => void }) {
  const [time, setTime] = useState(() => clock.format(new Date()))
  const cover = useCover(track?.cover)

  useEffect(() => {
    const id = setInterval(() => setTime(clock.format(new Date())), 5_000)
    return () => clearInterval(id)
  }, [])

  const texture = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 1024
    canvas.height = 576
    const ctx = canvas.getContext("2d")!
    const family = getComputedStyle(document.body).fontFamily
    // Tokyo Night Storm, the real editor theme
    ctx.fillStyle = "#24283b"
    ctx.fillRect(0, 0, 1024, 576)
    let x = 64
    if (cover) {
      // The art sits on the left, and a faint enlarged copy tints the screen.
      ctx.globalAlpha = 0.22
      ctx.drawImage(cover, 0, -224, 1024, 1024)
      ctx.globalAlpha = 1
      ctx.drawImage(cover, 48, 64, 448, 448)
      x = 544
    }
    const width = 1024 - x - 40
    ctx.fillStyle = "#c0caf5"
    ctx.font = `700 ${cover ? 112 : 190}px ${family}`
    ctx.fillText(time, x, cover ? 156 : track ? 270 : 330, width)
    if (track) {
      let y = cover ? 256 : 370
      ctx.fillStyle = "#7aa2f7"
      ctx.font = `600 46px ${family}`
      ctx.fillText(track.playing ? "Listening to" : "Last played", x, y)
      ctx.fillStyle = "#ffffff"
      ctx.font = `700 64px ${family}`
      for (const line of wrap(ctx, track.name, width, cover ? 2 : 1))
        ctx.fillText(line, x, (y += 74))
      ctx.fillStyle = "#9ece6a"
      ctx.font = `600 42px ${family}`
      ctx.fillText(wrap(ctx, track.artist, width, 1)[0] ?? "", x, y + 68)
    }
    const result = new THREE.CanvasTexture(canvas)
    result.colorSpace = THREE.SRGBColorSpace
    result.anisotropy = 8
    return result
  }, [time, track, cover])

  useEffect(() => {
    redraw()
    return () => texture.dispose()
  }, [texture, redraw])

  return (
    <mesh position={[0, 6, 8.8]}>
      <planeGeometry args={[527, 296.4]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

export default function HeroScene({
  track,
  onReady,
}: {
  track?: Track
  onReady: () => void
}) {
  const wrapper = useRef<HTMLDivElement>(null)
  const root = useRef<RootState | null>(null) // set once shaders are ready
  const pointer = useRef({ x: 0, y: 0 })
  // Fans ask for frames forever, so the loop only runs around cursor movement.
  const [awake, setAwake] = useState(false)
  const [compiled, setCompiled] = useState(false)
  const [onCompiled] = useState(() => (state: RootState) => {
    root.current = state
    setCompiled(true)
  })
  const [redraw] = useState(() => () => {
    const state = root.current
    state?.gl.render(state.scene, state.camera)
  })

  useEffect(() => {
    if (!compiled) return
    setAwake(true)
    let onScreen = true
    let timer = setTimeout(() => setAwake(false), 1500)
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (!onScreen) setAwake(false)
    })
    observer.observe(wrapper.current!)

    const onMove = (e: PointerEvent) => {
      if (!onScreen) return
      pointer.current.x = (e.clientX / innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / innerHeight) * 2 - 1
      setAwake(true)
      clearTimeout(timer)
      timer = setTimeout(() => setAwake(false), 1500)
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      window.removeEventListener("pointermove", onMove)
    }
  }, [compiled])

  return (
    <div ref={wrapper} aria-hidden className="absolute inset-0">
      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        frameloop={awake ? "demand" : "never"}
        camera={{ fov: 26, near: 1, far: 60 }}
      >
        <Prepare onCompiled={onCompiled} />
        <CameraDrift pointer={pointer} onReady={onReady} />
        {/* Plain lights: an environment map would block the page while its
            shaders compile. */}
        <hemisphereLight args={["#ffffff", "#a1a1aa", 1.9]} />
        <directionalLight position={[-3, 3, 10]} intensity={0.7} />
        <directionalLight
          position={[-6, 12, 8]}
          intensity={1.7}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-radius={6}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
          shadow-camera-left={-7}
          shadow-camera-right={7}
          shadow-camera-top={7}
          shadow-camera-bottom={-7}
          shadow-camera-far={30}
        />

        <group scale={SCALE}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[2000, 1600]} />
            <shadowMaterial opacity={0.16} />
          </mesh>
          {/* Invisible desk: hides the arm's clamp, which reaches below it. */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -1, 0]}
            renderOrder={-1}
          >
            <planeGeometry args={[2000, 1600]} />
            <meshBasicMaterial colorWrite={false} />
          </mesh>

          <group position={[330, 0, -40]}>
            <Case />
            <group position={[88, 250, -72]} rotation={[0, -Math.PI / 2, 0]}>
              <Motherboard />
              <Cooler />
              <Memory />
              <Gpu />
            </group>
          </group>

          <group position={[-130, 330, -130]}>
            <Monitor />
            <LiveScreen track={track} redraw={redraw} />
            <Mount deskY={-330} />
            <group position={[-50, 161, 0]}>
              <Light />
            </group>
          </group>
          <group position={[-180, 0, 110]}>
            <Keyboard />
          </group>
          <group position={[85, 0, 130]}>
            <Mouse />
          </group>
        </group>
      </Canvas>
    </div>
  )
}
