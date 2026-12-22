"use client"

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import {
  Canvas,
  useThree,
  type RootState,
  type ThreeEvent,
} from "@react-three/fiber"
import {
  CameraControls,
  CameraControlsImpl,
  Environment,
  Lightformer,
} from "@react-three/drei"
import * as THREE from "three"
import {
  BootDrive,
  Case,
  Cooler,
  Cpu,
  Desk,
  Explodable,
  Gpu,
  Iems,
  Keyboard,
  Light,
  Memory,
  Monitor,
  Motherboard,
  Mount,
  Mouse,
  Mousepad,
  Psu,
  Storage,
  Webcam,
  atRest,
  prefersReducedMotion,
} from "./rig-models"
import {
  ALL_PARTS,
  RIG_GROUPS,
  useRig,
  type PartId,
  type ViewName,
} from "./rig-store"

type Vec3 = [number, number, number]

/** Models are in millimetres; one world unit is 10 cm. */
const SCALE = 0.01
const HOVER_TINT = "#6366f1" // chart-2; three.js can't parse oklch()

const VIEWS: Record<ViewName, Vec3> = {
  angle: [-0.62, 0.5, 1],
  front: [0, 0.1, 1],
  side: [-1, 0.16, 0.12],
  top: [0, 1, 0.001],
}

/* ---------------------------------- Parts --------------------------------- */

const partGroups = new Map<PartId, { group: THREE.Group; view: Vec3 }>()
const pcParts = RIG_GROUPS[0].parts

/** Inside parts are boxed in, so the rest of the build fades around them. */
const isGhost = (id: PartId, selected: PartId | null) =>
  selected !== null &&
  selected !== id &&
  selected !== "Case" &&
  pcParts.includes(selected) &&
  pcParts.includes(id)

type SavedMaterial = {
  opacity: number
  transparent: boolean
  depthWrite: boolean
}

function Part({
  id,
  explode = [0, 0, 0],
  view = VIEWS.angle,
  children,
}: {
  id: PartId
  /** How far the part travels, in its parent's space, at 100% explode. */
  explode?: Vec3
  /** Direction the camera looks from when the part is selected. */
  view?: Vec3
  children: React.ReactNode
}) {
  const ref = useRef<THREE.Group>(null)
  const invalidate = useThree((s) => s.invalidate)
  const hidden = useRig((s) => s.hidden.includes(id))
  const hovered = useRig((s) => s.hovered === id && s.selected !== id)
  const ghost = useRig((s) => isGhost(id, s.selected))
  const power = useRig((s) => s.power)
  const [vx, vy, vz] = view

  useLayoutEffect(() => {
    partGroups.set(id, { group: ref.current!, view: [vx, vy, vz] })
    return () => void partGroups.delete(id)
  }, [id, vx, vy, vz])

  useLayoutEffect(() => {
    ref.current!.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const material = object.material as THREE.Material
      const base: SavedMaterial = (material.userData.base ??= {
        opacity: material.opacity,
        transparent: material.transparent,
        depthWrite: material.depthWrite,
      })
      material.opacity = ghost ? base.opacity * 0.07 : base.opacity
      material.transparent = ghost || base.transparent
      material.depthWrite = !ghost && base.depthWrite
      material.needsUpdate = true
      if (material instanceof THREE.MeshStandardMaterial) {
        material.emissive.set(hovered ? HOVER_TINT : "#000000")
        material.emissiveIntensity = 0.14
      }
      object.visible = !(ghost && object.userData.hideInXray)
      object.userData.castShadow ??= object.castShadow
      object.castShadow = object.userData.castShadow && !ghost
    })
    invalidate()
    // `hidden` and `power` swap materials, so new ones need the same treatment.
  }, [ghost, hovered, hidden, power, invalidate])

  // Faded parts let the pointer through to whatever is behind them.
  const onHover = (e: ThreeEvent<PointerEvent>) => {
    if (ghost) return
    e.stopPropagation()
    if (e.pointerType === "mouse") useRig.getState().hover(id)
  }
  const onLeave = () => {
    if (useRig.getState().hovered === id) useRig.getState().hover(null)
  }
  const onPick = (e: ThreeEvent<MouseEvent>) => {
    if (ghost) return
    e.stopPropagation()
    // `delta` is how far the pointer moved: a drag is an orbit, not a click.
    if (e.delta <= 4) useRig.getState().select(id)
  }

  return (
    <Explodable offset={explode}>
      <group
        ref={ref}
        onPointerOver={onHover}
        onPointerOut={onLeave}
        onClick={onPick}
      >
        {!hidden && children}
      </group>
    </Explodable>
  )
}

const MONITOR: Vec3 = [-90, 365, -130]
const MONITOR_TOP = MONITOR[1] + 161
const INSIDE: Vec3 = [-1, 0.3, 0.55]

function Rig({ padArt }: { padArt: string | null }) {
  return (
    <>
      <group position={[545, 0, -40]}>
        <Explodable offset={[260, 60, 0]}>
          <Part id="Case" view={[-0.9, 0.35, 1]}>
            <Case />
          </Part>
          <Part id="PSU" explode={[0, 0, -260]} view={[-1, 0.7, 0.7]}>
            <Psu />
          </Part>
          <Part id="Storage" explode={[-130, 0, 420]} view={[-0.7, 0.9, 1]}>
            <Storage />
          </Part>
          {/* Board space: see rig-models. The board faces the glass. */}
          <group position={[88, 250, -72]} rotation={[0, -Math.PI / 2, 0]}>
            <Part id="Motherboard" view={INSIDE}>
              <Motherboard />
            </Part>
            <Part id="CPU" explode={[0, 0, 70]} view={INSIDE}>
              <Cpu />
            </Part>
            <Part id="Cooler" explode={[0, 90, 190]} view={INSIDE}>
              <Cooler />
            </Part>
            <Part id="Memory" explode={[120, 40, 80]} view={INSIDE}>
              <Memory />
            </Part>
            <Part id="Boot drive" explode={[-60, 0, 60]} view={INSIDE}>
              <BootDrive />
            </Part>
            <Part id="GPU" explode={[0, -60, 200]} view={[-1, -0.25, 0.6]}>
              <Gpu />
            </Part>
          </group>
        </Explodable>
      </group>

      <group position={MONITOR}>
        <Part id="Monitor" explode={[0, 40, 130]} view={[-0.25, 0.1, 1]}>
          <Monitor />
        </Part>
        <Part id="Mount" view={[0.75, 0.35, -1]}>
          <Mount deskY={-MONITOR[1]} />
        </Part>
      </group>
      <group position={[MONITOR[0] - 50, MONITOR_TOP, MONITOR[2]]}>
        <Part id="Light" explode={[0, 110, 130]} view={[-0.5, -0.1, 1]}>
          <Light />
        </Part>
      </group>
      <group position={[MONITOR[0] + 205, MONITOR_TOP, MONITOR[2]]}>
        <Part id="Webcam" explode={[0, 170, 130]} view={[-0.5, 0.2, 1]}>
          <Webcam />
        </Part>
      </group>

      <group position={[-270, 0, 180]}>
        <Part id="Keyboard" explode={[0, 60, 60]} view={[-0.3, 1, 1]}>
          <Keyboard />
        </Part>
      </group>
      <group position={[140, 0, 150]}>
        <Part id="Mousepad" view={[-0.1, 1.2, 1]}>
          <Mousepad art={padArt} />
        </Part>
        <group position={[50, 4, 20]}>
          <Part id="Mouse" explode={[0, 90, 0]} view={[-1, 0.8, -0.7]}>
            <Mouse />
          </Part>
        </group>
      </group>
      <group position={[-560, 0, 200]}>
        <Part id="IEMs" explode={[0, 60, 0]} view={[-0.3, 1, 1]}>
          <Iems />
        </Part>
      </group>
    </>
  )
}

/* --------------------------------- Camera --------------------------------- */

function CameraRig({ wheelZoom }: { wheelZoom: boolean }) {
  const ref = useRef<CameraControlsImpl>(null)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const width = useThree((s) => s.size.width)
  const height = useThree((s) => s.size.height)
  const invalidate = useThree((s) => s.invalidate)
  const selected = useRig((s) => s.selected)
  const request = useRig((s) => s.camera)
  const explode = useRig((s) => s.explode)

  /** Moves the camera so `ids` fill the canvas, seen from `direction`. */
  const frame = useCallback(
    (ids: PartId[], direction: Vec3 | null, animate = true) => {
      const controls = ref.current
      if (!controls) return

      const points: THREE.Vector3[] = []
      const bounds = new THREE.Box3()
      atRest(scene, () => {
        for (const id of ids) {
          const part = partGroups.get(id)
          if (!part) continue
          const box = new THREE.Box3().setFromObject(part.group)
          if (box.isEmpty()) continue
          bounds.union(box)
          for (const x of [box.min.x, box.max.x])
            for (const y of [box.min.y, box.max.y])
              for (const z of [box.min.z, box.max.z])
                points.push(new THREE.Vector3(x, y, z))
        }
      })
      if (!points.length) return

      const center = bounds.getCenter(new THREE.Vector3())
      const back = direction
        ? new THREE.Vector3(...direction)
        : controls
            .getPosition(new THREE.Vector3())
            .sub(controls.getTarget(new THREE.Vector3()))
      back.normalize()
      const right = new THREE.Vector3(0, 1, 0).cross(back).normalize()
      const up = back.clone().cross(right)

      const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)
      const tanH = tanV * camera.aspect
      let distance = 0
      for (const point of points) {
        const p = point.sub(center)
        distance = Math.max(
          distance,
          Math.abs(p.dot(right)) / tanH + p.dot(back),
          Math.abs(p.dot(up)) / tanV + p.dot(back)
        )
      }
      // A single part gets more air, and sits higher to clear the info card.
      const single = ids.length === 1
      distance *= single ? 1.4 : 1.08
      if (single) center.addScaledVector(up, -distance * tanV * 0.2)
      const eye = back.multiplyScalar(distance).add(center)
      eye.y = Math.max(eye.y, 0.4) // stay above the desk
      void controls.setLookAt(
        ...eye.toArray(),
        ...center.toArray(),
        animate && !prefersReducedMotion()
      )
      invalidate()
    },
    [camera, scene, invalidate]
  )

  const visibleParts = () => {
    const { hidden } = useRig.getState()
    return ALL_PARTS.filter((id) => !hidden.includes(id))
  }

  // First view, and again whenever the canvas changes shape.
  const ready = useRef(false)
  useLayoutEffect(() => {
    if (!width || !height) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const current = useRig.getState().selected
    frame(
      current ? [current] : visibleParts(),
      ready.current ? null : VIEWS.angle,
      false
    )
    ready.current = true
  }, [width, height, camera, frame])

  useEffect(() => {
    if (selected) frame([selected], partGroups.get(selected)?.view ?? null)
  }, [selected, frame])

  useEffect(() => {
    if (request?.type === "view") frame(visibleParts(), VIEWS[request.view])
    if (request?.type === "zoom")
      void ref.current?.dollyTo(ref.current.distance * request.factor, true)
    invalidate()
  }, [request, frame, invalidate])

  // Follow the parts out once the slider rests.
  const lastExplode = useRef(explode)
  useEffect(() => {
    invalidate()
    if (lastExplode.current === explode) return
    const timer = setTimeout(() => {
      lastExplode.current = explode
      const current = useRig.getState().selected
      frame(current ? [current] : visibleParts(), null)
    }, 200)
    return () => clearTimeout(timer)
  }, [explode, frame, invalidate])

  useEffect(() => {
    const controls = ref.current
    if (!controls) return
    controls.mouseButtons.wheel = wheelZoom
      ? CameraControlsImpl.ACTION.DOLLY
      : CameraControlsImpl.ACTION.NONE
  }, [wheelZoom])

  return (
    <CameraControls
      ref={ref}
      minDistance={0.6}
      maxDistance={70}
      maxPolarAngle={Math.PI * 0.62}
      smoothTime={0.3}
      draggingSmoothTime={0.08}
      dollyToCursor
    />
  )
}

/* ---------------------------------- Scene --------------------------------- */

export default function RigScene({
  dark,
  padArt,
  fullscreen,
}: {
  dark: boolean
  padArt: string | null
  fullscreen: boolean
}) {
  const wrapper = useRef<HTMLDivElement>(null)
  const root = useRef<RootState | null>(null)
  const [onScreen, setOnScreen] = useState(true)
  // The wheel scrolls the page until the visitor clicks into the model.
  const [engaged, setEngaged] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting)
    )
    observer.observe(wrapper.current!)
    const redraw = () => root.current?.invalidate()
    window.addEventListener("rig:invalidate", redraw)
    return () => {
      observer.disconnect()
      window.removeEventListener("rig:invalidate", redraw)
    }
  }, [])

  return (
    <div
      ref={wrapper}
      onPointerDown={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      // A vertical swipe scrolls the page; sideways orbits and pinch zooms.
      // camera-controls sets touch-action inline, hence the `!`.
      className={
        fullscreen
          ? "size-full [&_canvas]:touch-none!"
          : "size-full [&_canvas]:touch-pan-y!"
      }
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        frameloop={onScreen ? "demand" : "never"}
        camera={{ fov: 32, near: 0.05, far: 150, position: [-8, 7, 13] }}
        onCreated={(state) => {
          root.current = state
        }}
        onPointerMissed={() => useRig.getState().select(null)}
      >
        <ambientLight intensity={dark ? 0.25 : 0.6} />
        <directionalLight
          position={[-6, 13, 9]}
          intensity={dark ? 1.5 : 2.1}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={12}
          shadow-camera-bottom={-12}
          shadow-camera-far={40}
        />
        {/* Studio reflections, rendered locally instead of loading an HDR */}
        <Environment
          key={String(dark)}
          resolution={128}
          frames={1}
          environmentIntensity={dark ? 0.45 : 0.7}
        >
          <color attach="background" args={[dark ? "#3f3f46" : "#a1a1aa"]} />
          <Lightformer
            intensity={3}
            position={[0, 6, 0]}
            rotation-x={Math.PI / 2}
            scale={[10, 6, 1]}
          />
          <Lightformer
            intensity={2}
            position={[-6, 2, 3]}
            rotation-y={Math.PI / 2}
            scale={[8, 3, 1]}
          />
          <Lightformer
            intensity={1.2}
            position={[5, 2, 5]}
            rotation-y={-Math.PI / 1.4}
            scale={[4, 4, 1]}
          />
        </Environment>

        <group scale={SCALE}>
          <Desk dark={dark} />
          <Rig padArt={padArt} />
        </group>
        <CameraRig wheelZoom={engaged || fullscreen} />
      </Canvas>
    </div>
  )
}
