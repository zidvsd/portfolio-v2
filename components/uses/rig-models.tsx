"use client"

// Hand-built models of the gear in lib/constants/uses.ts. All sizes are in
// millimetres. Colours are the products' own, so they don't use theme tokens.

import { useLayoutEffect, useMemo, useRef } from "react"
import { useFrame, type ThreeElements } from "@react-three/fiber"
import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { USES } from "@/lib/constants/uses"
import { useRig } from "./rig-store"

type Vec3 = [number, number, number]

const FLAT: Vec3 = [-Math.PI / 2, 0, 0]

const WHITE = "#eceef1"
const BLACK = "#1b1c1f"
const GRAPHITE = "#34363b"
const STEEL = "#b9bec6"
const GOLD = "#c9a24b"

// Not confirmed by the owner yet: change these if the real ones differ.
const MOUSE_COLOR = WHITE
const IEM_COLOR = "#5b5f67"
const PAD_COLOR = "#d9d6e6"

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

/* ------------------------------ Exploded view ----------------------------- */

const explodables = new Set<{ group: THREE.Group; offset: Vec3 }>()

/** Runs `measure` with every part at its final exploded position. */
export function atRest<T>(scene: THREE.Object3D, measure: () => T): T {
  const { explode } = useRig.getState()
  const saved = [...explodables].map(({ group, offset }) => {
    const position = group.position.clone()
    group.position.set(...offset).multiplyScalar(explode)
    return { group, position }
  })
  scene.updateMatrixWorld(true)
  const result = measure()
  saved.forEach(({ group, position }) => group.position.copy(position))
  scene.updateMatrixWorld(true)
  return result
}

export function Explodable({
  offset,
  children,
}: {
  offset: Vec3
  children: React.ReactNode
}) {
  const ref = useRef<THREE.Group>(null)
  const [x, y, z] = offset

  useLayoutEffect(() => {
    const entry = { group: ref.current!, offset: [x, y, z] as Vec3 }
    explodables.add(entry)
    return () => void explodables.delete(entry)
  }, [x, y, z])

  useFrame(({ invalidate }, delta) => {
    const position = ref.current!.position
    const { explode } = useRig.getState()
    const target = new THREE.Vector3(x, y, z).multiplyScalar(explode)
    if (position.distanceTo(target) < 0.1 || prefersReducedMotion()) {
      position.copy(target)
      return
    }
    position.lerp(target, 1 - Math.exp(-9 * Math.min(delta, 0.05)))
    invalidate()
  })

  return <group ref={ref}>{children}</group>
}

/* --------------------------------- Helpers -------------------------------- */

type Finish = {
  color?: string
  rough?: number
  metal?: number
  opacity?: number
}

function Finish({ color = WHITE, rough = 0.55, metal = 0, opacity }: Finish) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={rough}
      metalness={metal}
      transparent={opacity !== undefined}
      opacity={opacity ?? 1}
    />
  )
}

type MeshProps = Omit<ThreeElements["mesh"], "args" | "children">

function Box({
  size,
  r = 1,
  color,
  rough,
  metal,
  opacity,
  ...mesh
}: MeshProps & Finish & { size: Vec3; r?: number }) {
  const [w, h, d] = size
  const geometry = useMemo(
    () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)),
    [w, h, d, r]
  )
  return (
    <mesh castShadow receiveShadow geometry={geometry} {...mesh}>
      <Finish {...{ color, rough, metal, opacity }} />
    </mesh>
  )
}

function roundedShape(width: number, height: number, radius: number) {
  const x = width / 2
  const y = height / 2
  const shape = new THREE.Shape()
  shape.moveTo(-x + radius, -y)
  shape.lineTo(x - radius, -y).quadraticCurveTo(x, -y, x, -y + radius)
  shape.lineTo(x, y - radius).quadraticCurveTo(x, y, x - radius, y)
  shape.lineTo(-x + radius, y).quadraticCurveTo(-x, y, -x, y - radius)
  shape.lineTo(-x, -y + radius).quadraticCurveTo(-x, -y, -x + radius, -y)
  return shape
}

/** Flat rounded rectangle with 0..1 UVs, so it can carry a print. */
function roundedPlane(width: number, height: number, radius: number) {
  const geometry = new THREE.ShapeGeometry(roundedShape(width, height, radius))
  const { position, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5)
  }
  return geometry
}

/** Cylinder along y, or along z when `flat`. */
function Disc({
  r,
  h,
  flat,
  color,
  rough,
  metal,
  ...mesh
}: MeshProps & Finish & { r: number; h: number; flat?: boolean }) {
  return (
    <mesh
      castShadow
      receiveShadow
      rotation={flat ? [Math.PI / 2, 0, 0] : undefined}
      {...mesh}
    >
      <cylinderGeometry args={[r, r, h, 40]} />
      <Finish {...{ color, rough, metal }} />
    </mesh>
  )
}

/** Rounded bar between two points. */
function Bar({
  from,
  to,
  width,
  depth = width,
  ...finish
}: Finish & { from: Vec3; to: Vec3; width: number; depth?: number }) {
  const a = new THREE.Vector3(...from)
  const b = new THREE.Vector3(...to)
  const direction = b.clone().sub(a)
  const length = direction.length()
  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize()
  )
  return (
    <Box
      size={[width, length + width * 0.6, depth]}
      r={Math.min(width, depth) / 2.2}
      position={a.add(b).multiplyScalar(0.5)}
      quaternion={quaternion}
      {...finish}
    />
  )
}

function Cable({
  points,
  r = 1,
  color,
  rough = 0.5,
}: Finish & { points: Vec3[]; r?: number }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(...p))
    )
    return new THREE.TubeGeometry(curve, points.length * 12, r, 8)
  }, [points, r])
  return (
    <mesh castShadow geometry={geometry}>
      <Finish color={color} rough={rough} />
    </mesh>
  )
}

function useCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void
) {
  return useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    draw(canvas.getContext("2d")!)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return texture
    // `draw` is always a module-level function.
  }, [width, height, draw])
}

/** Perforated steel. Painted, not cut out, so it stays smooth from afar. */
function drawHoles(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = WHITE
  ctx.fillRect(0, 0, 64, 64)
  ctx.fillStyle = "#6d7178"
  for (const [x, y] of [
    [8, 4],
    [40, 36],
  ]) {
    ctx.beginPath()
    ctx.roundRect(x, y, 16, 24, 8)
    ctx.fill()
  }
}

function MeshPanel({
  width,
  height,
  ...mesh
}: MeshProps & { width: number; height: number }) {
  const base = useCanvasTexture(64, 64, drawHoles)
  const holes = useMemo(() => {
    const texture = base.clone()
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(width / 11, height / 11)
    return texture
  }, [base, width, height])
  return (
    <mesh castShadow receiveShadow {...mesh}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        map={holes}
        roughness={0.55}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

/* ----------------------------------- Fan ---------------------------------- */

function fanGeometry(size: number, depth: number) {
  const s = size / 2
  const shape = new THREE.Shape()
  const c = size * 0.06
  shape.moveTo(-s + c, -s)
  shape.lineTo(s - c, -s).quadraticCurveTo(s, -s, s, -s + c)
  shape.lineTo(s, s - c).quadraticCurveTo(s, s, s - c, s)
  shape.lineTo(-s + c, s).quadraticCurveTo(-s, s, -s, s - c)
  shape.lineTo(-s, -s + c).quadraticCurveTo(-s, -s, -s + c, -s)
  shape.holes.push(
    new THREE.Path().absarc(0, 0, s * 0.95, 0, Math.PI * 2, true)
  )
  const frame = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 40,
  }).translate(0, 0, -depth / 2)

  const blades = Array.from({ length: 9 }, (_, i) => {
    const blade = new THREE.BoxGeometry(s * 0.66, s * 0.4, 1.2, 6, 1, 1)
    blade.rotateX(0.6)
    blade.translate(s * 0.58, 0, 0)
    // Sweep each blade backwards as it leaves the hub.
    const position = blade.attributes.position
    for (let v = 0; v < position.count; v++) {
      const t = (position.getX(v) - s * 0.25) / s
      position.setY(v, position.getY(v) - t * t * s * 0.45)
    }
    blade.rotateZ((i / 9) * Math.PI * 2)
    return blade
  })
  const rotor = mergeGeometries([
    ...blades,
    new THREE.CylinderGeometry(s * 0.3, s * 0.3, depth * 0.7, 32).rotateX(
      Math.PI / 2
    ),
  ])
  rotor.computeVertexNormals()
  return { frame, rotor }
}

function Fan({
  size,
  depth,
  color,
  framed = true,
  ...group
}: ThreeElements["group"] & {
  size: number
  depth: number
  color: string
  framed?: boolean
}) {
  const rotor = useRef<THREE.Mesh>(null)
  const geometry = useMemo(() => fanGeometry(size, depth), [size, depth])

  useFrame(({ invalidate }, delta) => {
    if (!useRig.getState().power || prefersReducedMotion()) return
    rotor.current!.rotation.z -= Math.min(delta, 0.05) * 7
    invalidate()
  })

  return (
    <group {...group}>
      {framed && (
        <mesh castShadow receiveShadow geometry={geometry.frame}>
          <Finish color={color} />
        </mesh>
      )}
      <mesh ref={rotor} castShadow geometry={geometry.rotor}>
        <Finish color={color} rough={0.4} />
      </mesh>
    </group>
  )
}

/* ------------------------------ PC: the case ------------------------------ */

// Origin: centre of the footprint, on the desk. Front faces +z, glass faces -x.
export function Case() {
  return (
    <>
      {[-75, 75].flatMap((x) =>
        [-150, 150].map((z) => (
          <Box
            key={`${x}${z}`}
            size={[36, 12, 36]}
            r={3}
            position={[x, 6, z]}
          />
        ))
      )}
      <Box size={[210, 4, 374]} position={[0, 14, 0]} />
      <Box size={[4, 396, 374]} position={[103, 212, 0]} />
      <Box size={[206, 396, 4]} position={[0, 212, -185]} />

      {/* PSU shroud */}
      <Box size={[196, 3, 366]} position={[0, 112, 0]} />
      <Box size={[3, 96, 366]} position={[-97, 64, 0]} />

      <Explodable offset={[0, 130, 0]}>
        <MeshPanel
          width={180}
          height={344}
          position={[0, 409, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
        <Box size={[15, 5, 374]} position={[-97.5, 409, 0]} />
        <Box size={[15, 5, 374]} position={[97.5, 409, 0]} />
        <Box size={[182, 5, 15]} position={[0, 409, 179.5]} />
        <Box size={[182, 5, 15]} position={[0, 409, -179.5]} />
      </Explodable>

      <Explodable offset={[0, 0, 170]}>
        <MeshPanel width={188} height={326} position={[0, 237, 197]} />
        <Box size={[12, 400, 14]} position={[-99, 212, 191]} />
        <Box size={[12, 400, 14]} position={[99, 212, 191]} />
        <Box size={[188, 12, 14]} position={[0, 406, 191]} />
        <Box size={[188, 62, 14]} position={[0, 43, 191]} />
      </Explodable>

      <Explodable offset={[-150, 0, 260]}>
        {/* Clicks pass through the glass to the parts inside. */}
        <mesh position={[-106, 212, 0]} raycast={() => null}>
          <boxGeometry args={[3, 368, 338]} />
          <meshStandardMaterial
            color="#dfe7ee"
            roughness={0.05}
            metalness={0.1}
            transparent
            opacity={0.13}
            depthWrite={false}
          />
        </mesh>
        <Box size={[4, 14, 366]} position={[-106, 403, 0]} />
        <Box size={[4, 14, 366]} position={[-106, 21, 0]} />
        <Box size={[4, 370, 14]} position={[-106, 212, 176]} />
        <Box size={[4, 370, 14]} position={[-106, 212, -176]} />
        {[21, 403].flatMap((y) =>
          [-174, 174].map((z) => (
            <Disc
              key={`${y}${z}`}
              r={6}
              h={6}
              color={BLACK}
              position={[-110, y, z]}
              rotation={[0, 0, Math.PI / 2]}
            />
          ))
        )}
      </Explodable>
    </>
  )
}

/* --------------------------- PC: on the mainboard -------------------------- */

// These share "board space": x right, y up, z out of the board, with the origin
// at the centre of the PCB. Positions were read off the product photo.

const CAPACITORS: [number, number][] = [
  [-42, 92],
  [-42, 80],
  [-42, 68],
  [-42, 56],
  [-28, 100],
  [-10, 100],
  [80, 56],
  [80, 44],
  [80, 26],
  [60, -76],
]

const PORTS: { y: number; h: number; d: number; color: string }[] = [
  { y: 112, h: 16, d: 16, color: STEEL },
  { y: 84, h: 28, d: 13, color: "#2b3f7a" },
  { y: 43, h: 16, d: 8, color: STEEL },
  { y: 9, h: 16, d: 16, color: STEEL },
  { y: -15, h: 20, d: 26, color: STEEL },
  { y: -35, h: 14, d: 13, color: "#7fc4d8" },
]

function drawBoard(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#17181b"
  ctx.fillRect(0, 0, 824, 976)
  // Gigabyte's diagonal line art.
  const patches: [number, number, number, number][] = [
    [330, 40, 200, 190],
    [560, 250, 120, 180],
    [40, 560, 240, 150],
    [420, 560, 230, 130],
    [30, 780, 260, 170],
    [560, 760, 230, 190],
  ]
  for (const [x, y, w, h] of patches) {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x + w * 0.35, y)
    ctx.lineTo(x + w, y)
    ctx.lineTo(x + w * 0.65, y + h)
    ctx.lineTo(x, y + h)
    ctx.clip()
    ctx.strokeStyle = "#7b8088"
    ctx.lineWidth = 3
    for (let i = -h; i < w + h; i += 9) {
      ctx.beginPath()
      ctx.moveTo(x + i, y + h)
      ctx.lineTo(x + i + h, y)
      ctx.stroke()
    }
    ctx.restore()
  }
  ctx.fillStyle = "#d4d4d8"
  ctx.font = "bold 24px sans-serif"
  ctx.fillText("GIGABYTE", 350, 740)
  ctx.font = "20px sans-serif"
  ctx.fillText("A520M K V2", 290, 632)
}

export function Motherboard() {
  const print = useCanvasTexture(824, 976, drawBoard)
  return (
    <>
      <Box size={[206, 244, 1.6]} r={0.5} color="#17181b" />
      <mesh position={[0, 0, 0.9]} receiveShadow>
        <planeGeometry args={[206, 244]} />
        <meshStandardMaterial map={print} roughness={0.6} />
      </mesh>

      {PORTS.map((p) => (
        <Box
          key={p.y}
          size={[24, p.h, p.d]}
          position={[-94, p.y, p.d / 2]}
          color={p.color}
          metal={0.6}
          rough={0.35}
        />
      ))}

      {/* AM4 socket and brackets */}
      <Box size={[52, 46, 5]} position={[10, 34, 3]} color={GRAPHITE} />
      <Box size={[60, 10, 8]} position={[8, 82, 4]} color={BLACK} />
      <Box size={[60, 10, 8]} position={[8, -11, 4]} color={BLACK} />

      {/* DIMM slots, PCIe x16, PCIe x1, M.2, 24-pin, SATA */}
      <Box size={[6, 146, 8]} position={[66, 32, 4]} color={BLACK} />
      <Box size={[6, 146, 8]} position={[77, 32, 4]} color={BLACK} />
      <Box size={[108, 8, 10]} position={[-8, -71, 5]} color={BLACK} />
      <Box size={[26, 8, 10]} position={[-48, -50, 5]} color={BLACK} />
      <Box size={[6, 24, 6]} position={[50, -52, 3]} color={GRAPHITE} />
      <Box size={[12, 54, 12]} position={[96, 40, 6]} color={BLACK} />
      {[-32, -48, -76, -92].map((y) => (
        <Box key={y} size={[12, 13, 10]} position={[96, y, 5]} color={BLACK} />
      ))}

      {/* Chipset heatsink */}
      <Box
        size={[32, 32, 5]}
        position={[40, -96, 3]}
        color={BLACK}
        metal={0.5}
      />
      {Array.from({ length: 8 }, (_, i) => (
        <Box
          key={i}
          size={[1.6, 32, 10]}
          r={0.4}
          position={[26 + i * 4, -96, 9]}
          color={BLACK}
          metal={0.5}
        />
      ))}

      {/* VRM chokes, capacitors, battery */}
      {[86, 72, 58, 44].map((y) => (
        <Box
          key={y}
          size={[11, 11, 7]}
          position={[-55, y + 6, 4]}
          color={GRAPHITE}
        />
      ))}
      {CAPACITORS.map(([x, y]) => (
        <Disc
          key={`${x},${y}`}
          r={3.2}
          h={9}
          flat
          position={[x, y, 5]}
          color="#d8dade"
          metal={0.4}
          rough={0.35}
        />
      ))}
      <Disc
        r={10}
        h={4}
        flat
        position={[-14, -92, 3]}
        color={STEEL}
        metal={0.8}
        rough={0.3}
      />
    </>
  )
}

function drawCpu(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#c4c8ce"
  ctx.fillRect(0, 0, 256, 256)
  ctx.fillStyle = "#4b4f57"
  ctx.font = "bold 46px sans-serif"
  ctx.fillText("AMD", 28, 82)
  ctx.font = "bold 40px sans-serif"
  ctx.fillText("Ryzen", 28, 134)
  ctx.font = "24px sans-serif"
  ctx.fillText("5 5600", 28, 172)
}

export function Cpu() {
  const print = useCanvasTexture(256, 256, drawCpu)
  return (
    <>
      <Box size={[40, 40, 2]} r={0.6} color="#2f6a4a" position={[8, 34, 7]} />
      <Box
        size={[37, 37, 4]}
        r={1.5}
        color="#c4c8ce"
        metal={0.7}
        rough={0.35}
        position={[8, 34, 10]}
      />
      <mesh position={[8, 34, 12.1]}>
        <planeGeometry args={[33, 33]} />
        <meshStandardMaterial map={print} metalness={0.5} roughness={0.4} />
      </mesh>
    </>
  )
}

const FIN_COUNT = 44

export function Cooler() {
  const fins = useMemo(
    () =>
      mergeGeometries(
        [-19, 51].flatMap((x) =>
          Array.from({ length: FIN_COUNT }, (_, i) =>
            new THREE.BoxGeometry(42, 118, 0.7).translate(x, 0, 48 + i * 2.45)
          )
        )
      ),
    []
  )
  return (
    <group position={[-8, 34, 0]}>
      <Box
        size={[44, 40, 14]}
        r={2}
        position={[16, 0, 20]}
        color={STEEL}
        metal={0.8}
        rough={0.3}
      />
      {/* Heat pipes, bending from the base up into each tower */}
      {[-30, -18, -6, 6, 18, 30].map((y) => (
        <group key={y}>
          <Pipe y={y} x={-19} />
          <Pipe y={y} x={51} />
        </group>
      ))}
      {/* Dozens of faded layers would add up to fog, so x-ray skips them */}
      <mesh
        castShadow
        receiveShadow
        geometry={fins}
        userData={{ hideInXray: true }}
      >
        <Finish color={WHITE} metal={0.35} rough={0.4} />
      </mesh>
      {[-19, 51].map((x) => (
        <Box key={x} size={[43, 119, 2]} position={[x, 0, 155]} />
      ))}
      {[16, 86].map((x) => (
        <Fan
          key={x}
          size={120}
          depth={25}
          color={WHITE}
          position={[x, 0, 101]}
          rotation={[0, Math.PI / 2, 0]}
        />
      ))}
    </group>
  )
}

function Pipe({ y, x }: { y: number; x: number }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(16, y * 0.55, 20),
      new THREE.Vector3(16 + (x - 16) * 0.6, y * 0.7, 24),
      new THREE.Vector3(x, y, 46),
      new THREE.Vector3(x, y, 158),
    ])
    return new THREE.TubeGeometry(curve, 32, 3, 10)
  }, [x, y])
  return (
    <mesh castShadow geometry={geometry}>
      <Finish color={STEEL} metal={0.85} rough={0.25} />
    </mesh>
  )
}

export function Memory() {
  return (
    <>
      {[66, 77].map((x) => (
        <group key={x} position={[x, 32, 0]}>
          <Box
            size={[1.4, 133, 28]}
            r={0.3}
            color="#16181a"
            position={[0, 0, 19]}
          />
          <Box
            size={[1.6, 126, 3]}
            r={0.2}
            color={GOLD}
            metal={0.8}
            position={[0, 0, 7]}
          />
          {/* Vulcan Z heat spreader, notched along the top edge */}
          <Box
            size={[6.5, 133, 22]}
            r={1}
            color="#6a6d73"
            metal={0.6}
            rough={0.4}
            position={[0, 0, 24]}
          />
          {[-47, 0, 47].map((y) => (
            <Box
              key={y}
              size={[6.5, y ? 34 : 46, 6]}
              r={1}
              color="#7b7e85"
              metal={0.6}
              rough={0.4}
              position={[0, y, 36]}
            />
          ))}
        </group>
      ))}
    </>
  )
}

function drawSsd(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, 0, 640, 0)
  gradient.addColorStop(0, "#05070c")
  gradient.addColorStop(0.45, "#1583ad")
  gradient.addColorStop(1, "#05070c")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 640, 176)
  ctx.strokeStyle = "#37c5ee"
  ctx.lineWidth = 2
  for (let i = 0; i < 18; i++) {
    const cx = (i % 9) * 78 + (i > 8 ? 39 : 0)
    const cy = i > 8 ? 118 : 50
    ctx.beginPath()
    for (let k = 0; k < 7; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.PI / 6
      ctx.lineTo(cx + Math.cos(a) * 45, cy + Math.sin(a) * 45)
    }
    ctx.stroke()
  }
  ctx.fillStyle = "#fff"
  ctx.font = "bold 40px sans-serif"
  ctx.fillText("fanxiang", 24, 50)
  ctx.font = "bold 36px sans-serif"
  ctx.fillText("S500 PRO", 430, 118)
  ctx.font = "26px sans-serif"
  ctx.fillText("PCIe Gen3 x4", 430, 152)
}

export function BootDrive() {
  const print = useCanvasTexture(640, 176, drawSsd)
  return (
    <group position={[10, -52, 8]}>
      <Box size={[80, 22, 1]} r={0.3} color="#0f1a2a" />
      <Box size={[72, 20, 2]} r={0.4} color="#0b0d12" position={[-1, 0, 1.4]} />
      <mesh position={[-1, 0, 2.5]}>
        <planeGeometry args={[71, 19.5]} />
        <meshStandardMaterial map={print} roughness={0.4} />
      </mesh>
      <Box
        size={[4, 19, 1.2]}
        r={0.2}
        color={GOLD}
        metal={0.8}
        position={[38.5, 0, 0]}
      />
    </group>
  )
}

export function Gpu() {
  return (
    <group position={[27, -89, 76]}>
      {/* Backplate on top, shroud and fans facing down */}
      <Box
        size={[260, 3, 128]}
        color={GRAPHITE}
        metal={0.6}
        rough={0.4}
        position={[0, 20, 0]}
      />
      <Box
        size={[250, 16, 118]}
        color={STEEL}
        metal={0.7}
        rough={0.4}
        position={[0, 9, 0]}
      />
      <Box
        size={[260, 24, 130]}
        r={5}
        color={BLACK}
        rough={0.5}
        position={[0, -9, 0]}
      />
      <Box
        size={[262, 5, 12]}
        r={1}
        color={STEEL}
        metal={0.7}
        position={[0, -19.5, 0]}
      />
      {[-64, 64].map((x) => (
        <group key={x} position={[x, -21.5, 0]}>
          <Disc r={50} h={2} color="#0c0c0e" />
          <Fan
            size={102}
            depth={9}
            framed={false}
            color="#56595f"
            position={[0, -3, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Disc
            r={13}
            h={2}
            color={STEEL}
            metal={0.8}
            rough={0.3}
            position={[0, -7, 0]}
          />
        </group>
      ))}
      <Box
        size={[89, 2, 14]}
        r={0.3}
        color={GOLD}
        metal={0.7}
        position={[-35, 17, -70]}
      />
      <Box
        size={[2, 40, 126]}
        r={0.5}
        color={STEEL}
        metal={0.8}
        rough={0.3}
        position={[-131, 0, -4]}
      />
      <Box size={[26, 10, 8]} color={BLACK} position={[80, 12, 64]} />
      {/* Lit logo strip on the edge you see through the glass */}
      <PoweredGlow size={[74, 5, 1]} position={[-20, -4, 65.6]} on="#5cb8ff" />
    </group>
  )
}

/** A small light that follows the power switch. */
function PoweredGlow({
  size,
  on,
  off = "#3a3d42",
  ...mesh
}: MeshProps & { size: Vec3; on: string; off?: string }) {
  const power = useRig((s) => s.power)
  return (
    <mesh {...mesh}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={power ? on : off} toneMapped={!power} />
    </mesh>
  )
}

/* -------------------------- PC: under the shroud -------------------------- */

export function Psu() {
  return (
    <group position={[0, 62, -108]}>
      <Box size={[150, 86, 140]} r={2} color={BLACK} rough={0.5} />
      <Disc r={64} h={1} color="#0a0a0b" position={[0, 43.2, 0]} />
      <Fan
        size={122}
        depth={8}
        framed={false}
        color={GRAPHITE}
        position={[0, 45, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
      {[18, 32, 46, 60].map((r) => (
        <mesh key={r} position={[0, 50.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 1, 8, 48]} />
          <Finish color="#3f4146" metal={0.7} rough={0.35} />
        </mesh>
      ))}
      <Box size={[128, 1.6, 2]} color="#3f4146" position={[0, 50.5, 0]} />
      <Box size={[2, 1.6, 128]} color="#3f4146" position={[0, 50.5, 0]} />
      {/* Modular sockets */}
      {[-48, -16, 16, 48].flatMap((x) =>
        [14, -8].map((y) => (
          <Box
            key={`${x},${y}`}
            size={[24, 14, 3]}
            color="#0a0a0b"
            position={[x, y, 70]}
          />
        ))
      )}
      <Box
        size={[1, 60, 120]}
        color="#0d0e10"
        rough={0.3}
        position={[-75.2, 0, 0]}
      />
      <Box
        size={[1.4, 9, 26]}
        r={0.2}
        color="#83b81a"
        position={[-75.4, 12, 38]}
      />
    </group>
  )
}

export function Storage() {
  return (
    <group position={[0, 34, 90]}>
      <Box size={[147, 24, 102]} r={2} color={STEEL} metal={0.7} rough={0.4} />
      <Box
        size={[132, 1, 88]}
        r={0.5}
        color="#e8e9ec"
        position={[0, 12.4, 0]}
      />
      <Box
        size={[132, 1.2, 22]}
        r={0.5}
        color="#2456a6"
        position={[0, 12.5, -30]}
      />
      <Disc r={16} h={1} color={STEEL} metal={0.8} position={[-38, 12.8, 14]} />
      <Box
        size={[100, 1, 60]}
        r={0.4}
        color="#1f4d35"
        position={[0, -12.4, 0]}
      />
    </group>
  )
}

/* --------------------------------- Display -------------------------------- */

// A slice of the real uses.ts, in the real editor theme (Tokyo Night Storm).
function drawEditor(ctx: CanvasRenderingContext2D) {
  const W = 1600
  const H = 900
  ctx.fillStyle = "#24283b"
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = "#1f2335"
  ctx.fillRect(0, 0, W, 48)
  ctx.fillRect(0, 48, 330, H)
  ctx.fillStyle = "#24283b"
  ctx.fillRect(330, 0, 200, 48)
  ctx.fillStyle = "#7aa2f7"
  ctx.fillRect(330, 0, 200, 3)
  ctx.fillRect(0, H - 30, W, 30)

  ctx.font = "22px Consolas, monospace"
  ctx.fillStyle = "#c0caf5"
  ctx.fillText("uses.ts", 380, 32)
  ctx.fillStyle = "#1f2335"
  ctx.fillText("main", 20, H - 8)

  const files = [
    "app",
    "components",
    "  uses",
    "lib",
    "  constants",
    "    uses.ts",
    "public",
  ]
  files.forEach((name, i) => {
    ctx.fillStyle = name.endsWith("uses.ts") ? "#c0caf5" : "#737aa2"
    ctx.fillText(name, 28, 100 + i * 36)
  })

  type Token = [text: string, color: string]
  const lines: Token[][] = [
    [
      ["export const ", "#bb9af7"],
      ["USES", "#7aa2f7"],
      [" = [", "#89ddff"],
    ],
  ]
  for (const group of USES.slice(0, 2)) {
    lines.push([[`  // ${group.title}`, "#565f89"]])
    for (const { label, name } of group.items) {
      lines.push([
        ["  { ", "#89ddff"],
        ["label", "#73daca"],
        [": ", "#89ddff"],
        [`"${label}"`, "#9ece6a"],
        [", ", "#89ddff"],
        ["name", "#73daca"],
        [": ", "#89ddff"],
        [`"${name}"`, "#9ece6a"],
        [" },", "#89ddff"],
      ])
    }
  }
  lines.push([["]", "#89ddff"]])

  ctx.font = "26px Consolas, monospace"
  lines.forEach((tokens, i) => {
    const y = 96 + i * 37
    ctx.fillStyle = "#3b4261"
    ctx.fillText(String(i + 1).padStart(2), 352, y)
    let x = 410
    for (const [text, color] of tokens) {
      ctx.fillStyle = color
      ctx.fillText(text, x, y)
      x += ctx.measureText(text).width
    }
  })
}

// Origin: centre of the panel.
export function Monitor() {
  const power = useRig((s) => s.power)
  const screen = useCanvasTexture(1600, 900, drawEditor)
  return (
    <>
      <Box size={[540, 322, 16]} r={4} color={BLACK} />
      <Box size={[420, 210, 26]} r={10} color={BLACK} position={[0, 0, -16]} />
      <Box
        size={[540, 14, 19]}
        r={2}
        color={GRAPHITE}
        position={[0, -154, 0]}
      />
      <mesh position={[0, 6, 8.4]}>
        <planeGeometry args={[527, 296.4]} />
        {power ? (
          <meshBasicMaterial key="on" map={screen} toneMapped={false} />
        ) : (
          <meshStandardMaterial key="off" color="#08090b" roughness={0.25} />
        )}
      </mesh>
      <PoweredGlow size={[5, 2, 1]} position={[245, -154, 9.8]} on="#ffffff" />
    </>
  )
}

// Origin: centre of the monitor panel, so the plate always meets its back.
export function Mount({ deskY }: { deskY: number }) {
  const finish = { color: GRAPHITE, metal: 0.4, rough: 0.45 }
  const base: Vec3 = [170, deskY, -170]
  const shoulder: Vec3 = [170, deskY + 130, -170]
  const elbow: Vec3 = [-60, deskY + 160, -190]
  const wrist: Vec3 = [0, 0, -80]
  return (
    <>
      <Box
        size={[104, 10, 90]}
        r={5}
        position={[base[0], deskY + 5, base[2]]}
        {...finish}
      />
      <Box
        size={[50, 62, 8]}
        r={2}
        position={[base[0], deskY - 26, base[2] - 40]}
        {...finish}
      />
      <Box
        size={[50, 8, 56]}
        r={2}
        position={[base[0], deskY - 56, base[2] - 14]}
        {...finish}
      />
      <Disc
        r={5}
        h={26}
        color={STEEL}
        metal={0.8}
        position={[base[0], deskY - 40, base[2] + 2]}
      />
      <Disc
        r={17}
        h={140}
        position={[base[0], deskY + 70, base[2]]}
        {...finish}
      />
      <Bar from={shoulder} to={elbow} width={38} depth={30} {...finish} />
      <Disc r={21} h={52} position={shoulder} {...finish} />
      <Disc r={21} h={66} position={elbow} {...finish} />
      <Bar
        from={[elbow[0], elbow[1] + 24, elbow[2]]}
        to={[wrist[0], wrist[1], wrist[2] - 8]}
        width={42}
        depth={32}
        {...finish}
      />
      <Disc r={15} h={44} position={wrist} {...finish} />
      <Box size={[28, 28, 46]} r={4} position={[0, 0, -56]} {...finish} />
      <Box size={[116, 116, 5]} r={2} position={[0, 0, -32]} {...finish} />
    </>
  )
}

// Origin: top edge of the monitor, at the middle of the bar.
export function Light() {
  const power = useRig((s) => s.power)
  return (
    <>
      <mesh castShadow position={[0, 18, 14]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[11, 380, 12, 32]} />
        <Finish color={GRAPHITE} rough={0.4} metal={0.3} />
      </mesh>
      <mesh position={[0, 9, 20]} rotation={[0.55, 0, 0]}>
        <boxGeometry args={[366, 5, 9]} />
        <meshBasicMaterial
          color={power ? "#fff4dc" : "#9a9a96"}
          toneMapped={!power}
        />
      </mesh>
      <Box size={[52, 22, 30]} r={4} color={BLACK} position={[0, 14, -6]} />
      <Box
        size={[44, 78, 12]}
        r={5}
        color={BLACK}
        position={[0, -22, -38]}
        rotation={[0.12, 0, 0]}
      />
      <Box size={[44, 8, 34]} r={3} color={BLACK} position={[0, 12, -24]} />
      {power && (
        <spotLight
          color="#ffe9c4"
          position={[0, 10, 24]}
          angle={1.1}
          penumbra={1}
          intensity={14}
          distance={9}
          target-position={[0, -300, 260]}
        />
      )}
    </>
  )
}

// Origin: top edge of the monitor.
export function Webcam() {
  const face = useMemo(() => roundedPlane(76, 24, 11), [])
  return (
    <>
      <Box size={[84, 30, 30]} r={13} color={GRAPHITE} position={[0, 40, 4]} />
      <mesh geometry={face} position={[0, 40, 19.2]}>
        <Finish color="#08080a" rough={0.15} />
      </mesh>
      <Disc r={12} h={4} flat color={BLACK} position={[0, 40, 20]} />
      <Disc
        r={8}
        h={5}
        flat
        color="#0c1220"
        rough={0.08}
        metal={0.4}
        position={[0, 40, 20.6]}
      />
      <Disc
        r={3}
        h={5.4}
        flat
        color="#1f3358"
        rough={0.05}
        position={[0, 40, 20.8]}
      />
      <Disc r={7} h={12} color={BLACK} position={[0, 21, 2]} />
      <Box size={[52, 13, 42]} r={6} color={GRAPHITE} position={[0, 9, -4]} />
      <Box
        size={[46, 52, 9]}
        r={5}
        color={BLACK}
        position={[0, -16, -38]}
        rotation={[0.1, 0, 0]}
      />
      <Box size={[30, 8, 26]} r={3} color={BLACK} position={[0, 6, -30]} />
    </>
  )
}

/* ---------------------------------- Input --------------------------------- */

const UNIT = 19
const KEY_ROWS = [
  [...Array<number>(13).fill(1), 2],
  [1.5, ...Array<number>(12).fill(1), 1.5],
  [1.75, ...Array<number>(11).fill(1), 2.25],
  [2, ...Array<number>(13).fill(1)],
  [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1],
]

function keycapGeometry() {
  const caps: THREE.BufferGeometry[] = []
  KEY_ROWS.forEach((row, r) => {
    let x = -7.5 * UNIT
    for (const units of row) {
      const w = units * UNIT
      const cap = new RoundedBoxGeometry(w - 1.4, 9, UNIT - 1.4, 3, 1.4)
      // Taper towards the top, like a real cap.
      const position = cap.attributes.position
      for (let i = 0; i < position.count; i++) {
        if (position.getY(i) < 0) continue
        position.setX(i, position.getX(i) * (1 - 4 / w))
        position.setZ(i, position.getZ(i) * 0.8 - 0.8)
      }
      cap.computeVertexNormals()
      cap.translate(x + w / 2, 0, (r - 2) * UNIT)
      caps.push(cap)
      x += w
    }
  })
  return mergeGeometries(caps)
}

function drawRainbow(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, 0, 256, 0)
  gradient.addColorStop(0, "#ff7a1a")
  gradient.addColorStop(0.25, "#ffe01a")
  gradient.addColorStop(0.5, "#27e04c")
  gradient.addColorStop(0.78, "#1ad8ea")
  gradient.addColorStop(1, "#2440ff")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 8)
}

// Origin: centre of the footprint, on the desk.
export function Keyboard() {
  const power = useRig((s) => s.power)
  const caps = useMemo(keycapGeometry, [])
  const rainbow = useCanvasTexture(256, 8, drawRainbow)
  return (
    <group rotation={[0.07, 0, 0]} position={[0, 4, 0]}>
      <Box size={[299, 18, 109]} r={4} position={[0, 9, 0]} />
      <mesh position={[0, 18.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[287, 96]} />
        {power ? (
          <meshBasicMaterial key="on" map={rainbow} toneMapped={false} />
        ) : (
          <meshStandardMaterial key="off" color="#c9ccd1" />
        )}
      </mesh>
      <mesh castShadow receiveShadow geometry={caps} position={[0, 23, 0]}>
        <Finish color="#f4f5f7" rough={0.6} />
      </mesh>
    </group>
  )
}

// MCHOSE L7 Pro: 115.6 x 60.6 x 36 mm, symmetrical. -z is the front.
const MOUSE = { length: 115.6, width: 60.6, height: 36 }

/** Half width and height of the shell at t, from -1 (front) to 1 (back). */
function mouseProfile(t: number) {
  const end = Math.pow(1 - Math.pow(Math.abs(t), 4.5), 1 / 3)
  const waist = 1 - 0.09 * Math.exp(-Math.pow((t + 0.12) / 0.38, 2))
  const hump = 0.6 + 0.4 * Math.exp(-Math.pow((t - 0.22) / 0.62, 2))
  return {
    halfWidth: (MOUSE.width / 2) * end * waist,
    height: MOUSE.height * hump * Math.pow(end, 0.75),
  }
}

function mouseShell() {
  const rings = 72
  const sides = 48
  const vertices: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= rings; i++) {
    // Cosine spacing puts more rings at the rounded ends.
    const t = -Math.cos((i / rings) * Math.PI)
    const { halfWidth, height } = mouseProfile(t)
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI
      const cos = Math.cos(a)
      vertices.push(
        Math.sign(cos) * Math.pow(Math.abs(cos), 0.62) * halfWidth,
        Math.pow(Math.max(Math.sin(a), 0), 0.72) * height,
        (t * MOUSE.length) / 2
      )
    }
  }
  const row = sides + 1
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * row + j
      indices.push(a, a + 1, a + row, a + 1, a + row + 1, a + row)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  )
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

/** Seam between the two main buttons, following the curve of the shell. */
const MOUSE_SEAM: Vec3[] = Array.from({ length: 12 }, (_, i) => {
  const t = -0.97 + (i / 11) * 0.95
  return [0, mouseProfile(t).height, (t * MOUSE.length) / 2]
})

// Origin: centre of the footprint, on the pad.
export function Mouse() {
  const shell = useMemo(mouseShell, [])
  const wheelT = -0.62
  const wheel = mouseProfile(wheelT)
  return (
    <group position={[0, 1, 0]}>
      <mesh castShadow receiveShadow geometry={shell}>
        <meshStandardMaterial
          color={MOUSE_COLOR}
          roughness={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
      <Cable points={MOUSE_SEAM} r={0.55} color="#55585e" />
      <Box
        size={[9, 6, 24]}
        r={3}
        color="#55585e"
        position={[0, wheel.height - 2, (wheelT * MOUSE.length) / 2]}
      />
      <Disc
        r={9}
        h={6}
        color={BLACK}
        rough={0.8}
        position={[0, wheel.height - 4, (wheelT * MOUSE.length) / 2]}
        rotation={[0, 0, Math.PI / 2]}
      />
      {/* Side buttons */}
      {[-13, 9].map((z) => {
        const { halfWidth, height } = mouseProfile((z * 2) / MOUSE.length)
        return (
          <Box
            key={z}
            size={[4, 5.5, 20]}
            r={2}
            color="#c9ccd1"
            position={[-halfWidth * 0.93, height * 0.62, z]}
            rotation={[0, 0, -0.35]}
          />
        )
      })}
    </group>
  )
}

// Origin: centre of the footprint, on the desk.
export function Mousepad({ art }: { art: string | null }) {
  const top = useMemo(() => roundedPlane(484, 414, 14), [])
  const base = useMemo(
    () =>
      new THREE.ExtrudeGeometry(roundedShape(490, 420, 17), {
        depth: 4,
        bevelEnabled: false,
      }),
    []
  )
  const print = useMemo(() => {
    if (!art) return null
    const texture = new THREE.TextureLoader().load(art, () =>
      // The canvas only draws on demand, so ask for a frame once it arrives.
      window.dispatchEvent(new Event("rig:invalidate"))
    )
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return texture
  }, [art])
  return (
    <>
      <mesh castShadow receiveShadow geometry={base} rotation={FLAT}>
        <Finish color="#26262b" rough={0.95} />
      </mesh>
      <mesh
        receiveShadow
        geometry={top}
        position={[0, 4.15, 0]}
        rotation={FLAT}
      >
        <meshStandardMaterial
          color={print ? "#ffffff" : PAD_COLOR}
          map={print}
          roughness={0.95}
        />
      </mesh>
    </>
  )
}

/* ---------------------------------- Audio --------------------------------- */

const TIP_PROFILE = [
  [2.2, 0],
  [5.4, 0.6],
  [6, 2.4],
  [5.2, 5.2],
  [3.4, 7.4],
  [2, 8],
  [2, 3],
].map(([x, y]) => new THREE.Vector2(x, y))

function Earpiece(props: ThreeElements["group"]) {
  return (
    <group {...props}>
      {/* Zinc shell: a flattened teardrop */}
      <mesh castShadow scale={[1, 0.62, 0.86]}>
        <sphereGeometry args={[10.5, 40, 28]} />
        <Finish color={IEM_COLOR} metal={0.9} rough={0.28} />
      </mesh>
      <mesh castShadow position={[6, 0, -4]} scale={[1, 0.7, 0.8]}>
        <sphereGeometry args={[6.5, 32, 20]} />
        <Finish color={IEM_COLOR} metal={0.9} rough={0.28} />
      </mesh>
      <group position={[-7, -0.5, 4]} rotation={[0.35, 0, 1.25]}>
        <Disc
          r={2.7}
          h={9}
          color={STEEL}
          metal={0.9}
          rough={0.2}
          position={[0, 4, 0]}
        />
        <mesh castShadow position={[0, 6, 0]}>
          <latheGeometry args={[TIP_PROFILE, 32]} />
          <meshStandardMaterial
            color="#e6e7ea"
            roughness={0.7}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
      {/* 0.78 mm two-pin plug */}
      <Box size={[5, 5, 8]} r={1.5} color={BLACK} position={[9, 0, -9]} />
    </group>
  )
}

const SPLIT: Vec3 = [4, 1.5, -40]
const LEFT_WIRE: Vec3[] = [
  [-13, 7, 27],
  [-10, 9, 10],
  [-24, 3, -2],
  [-14, 1.5, -22],
  SPLIT,
]
const RIGHT_WIRE: Vec3[] = [
  [39, 7, 21],
  [42, 9, 4],
  [30, 3, -10],
  [14, 1.5, -26],
  SPLIT,
]
// The rest of the 1.2 m cable, resting in a loose coil.
const COIL: Vec3[] = [
  SPLIT,
  ...Array.from({ length: 34 }, (_, i): Vec3 => {
    const a = -0.4 - i * 0.62
    const r = 34 + Math.sin(i * 1.7) * 3
    return [10 + Math.cos(a) * r * 1.15, 1.4 + i * 0.12, -80 + Math.sin(a) * r]
  }),
  [62, 3, -62],
  [74, 3, -34],
]

// Origin: on the desk, between the two earpieces.
export function Iems() {
  return (
    <>
      <Earpiece position={[-22, 7, 36]} />
      <Earpiece position={[30, 7, 30]} rotation={[0, -0.3, 0]} />
      <Cable points={LEFT_WIRE} r={0.8} color={GRAPHITE} />
      <Cable points={RIGHT_WIRE} r={0.8} color={GRAPHITE} />
      <Cable points={COIL} r={1.1} color={GRAPHITE} />
      <Disc
        r={2.6}
        h={9}
        flat
        color={STEEL}
        metal={0.8}
        position={[4, 2.6, -42]}
      />
      {/* 3.5 mm plug */}
      <group position={[76, 3.4, -24]} rotation={[Math.PI / 2, 0, -0.15]}>
        <Disc r={3.4} h={20} color={BLACK} />
        <Disc
          r={1.75}
          h={14}
          color={GOLD}
          metal={0.9}
          rough={0.2}
          position={[0, 16, 0]}
        />
      </group>
    </>
  )
}

/* ---------------------------------- Stage --------------------------------- */

export function Desk({ dark }: { dark: boolean }) {
  return (
    <Box
      size={[1500, 22, 760]}
      r={8}
      position={[0, -11, 0]}
      color={dark ? "#3f3f46" : "#d4d4d8"}
      rough={0.8}
    />
  )
}
