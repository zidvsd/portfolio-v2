import { create } from "zustand"
import { USES, type UsesItem } from "@/lib/constants/uses"

/** Every part is keyed by its label in `lib/constants/uses.ts`. */
export type PartId = string

export const RIG_GROUPS: { title: string; parts: PartId[] }[] = [
  {
    title: "PC build",
    parts: [
      "Case",
      "Cooler",
      "CPU",
      "Memory",
      "GPU",
      "Boot drive",
      "Motherboard",
      "Storage",
      "PSU",
    ],
  },
  { title: "Display", parts: ["Monitor", "Mount", "Light", "Webcam"] },
  { title: "Input", parts: ["Keyboard", "Mouse", "Mousepad"] },
  { title: "Audio", parts: ["IEMs"] },
]

export const ALL_PARTS = RIG_GROUPS.flatMap((g) => g.parts)

const items = new Map(
  USES.flatMap((g) => g.items).map((item) => [item.label, item])
)

export const partInfo = (id: PartId): UsesItem =>
  items.get(id) ?? { label: id, name: id }

export const groupOf = (id: PartId) =>
  RIG_GROUPS.find((g) => g.parts.includes(id))!

export type ViewName = "angle" | "front" | "side" | "top"

/** Camera requests carry an id so that repeating the same one still fires. */
export type CameraRequest =
  | { type: "view"; view: ViewName; id: number }
  | { type: "zoom"; factor: number; id: number }

type RigState = {
  hidden: PartId[]
  selected: PartId | null
  hovered: PartId | null
  explode: number
  power: boolean
  camera: CameraRequest | null
  setVisible: (ids: PartId[], visible: boolean) => void
  isolate: (id: PartId) => void
  select: (id: PartId | null) => void
  hover: (id: PartId | null) => void
  setExplode: (value: number) => void
  setPower: (on: boolean) => void
  setView: (view: ViewName) => void
  zoom: (factor: number) => void
  reset: () => void
}

let requestId = 0

const initial = {
  hidden: [] as PartId[],
  selected: null,
  hovered: null,
  explode: 0,
  power: true,
  camera: null,
}

export const useRig = create<RigState>((set) => ({
  ...initial,
  setVisible: (ids, visible) =>
    set((s) => ({
      hidden: visible
        ? s.hidden.filter((id) => !ids.includes(id))
        : [...new Set([...s.hidden, ...ids])],
      hovered: null,
      selected:
        !visible && s.selected && ids.includes(s.selected) ? null : s.selected,
    })),
  isolate: (id) =>
    set({ hidden: ALL_PARTS.filter((p) => p !== id), selected: id }),
  // Picking a hidden part from the list brings it back.
  select: (id) =>
    set((s) => ({ selected: id, hidden: s.hidden.filter((p) => p !== id) })),
  hover: (hovered) => set({ hovered }),
  setExplode: (explode) => set({ explode }),
  setPower: (power) => set({ power }),
  setView: (view) =>
    set({ selected: null, camera: { type: "view", view, id: ++requestId } }),
  zoom: (factor) => set({ camera: { type: "zoom", factor, id: ++requestId } }),
  reset: () =>
    set({
      ...initial,
      camera: { type: "view", view: "angle", id: ++requestId },
    }),
}))
