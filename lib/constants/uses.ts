// Edit this file to update /uses. `spec` is optional detail shown in mono.
// Entries with `todo: true` render as "not listed yet" until you fill them in.
export type UsesItem = {
  label: string
  name: string
  spec?: string
  todo?: boolean
}

export type UsesGroup = { title: string; note?: string; items: UsesItem[] }

export const USES: UsesGroup[] = [
  {
    title: "The rig",
    note: "An all-white build. Budget AM4, still fast enough.",
    items: [
      {
        label: "CPU",
        name: "AMD Ryzen 5 5600",
        spec: "6C / 12T · 4.4 GHz boost",
      },
      { label: "Cooler", name: "Thermalright Assassin 120", spec: "white" },
      { label: "Motherboard", name: "Gigabyte A520M K V2", spec: "mATX · AM4" },
      { label: "GPU", name: "Sapphire Radeon RX 580", spec: "8 GB GDDR5" },
      {
        label: "Memory",
        name: "TeamGroup T-Force Vulcan",
        spec: "16 GB · DDR4-3200",
      },
      { label: "Boot drive", name: "Fanxiang NVMe SSD", spec: "512 GB" },
      { label: "Storage", name: "WD hard drive", spec: "1 TB" },
      { label: "Case", name: "Darkflash", spec: "white" },
      { label: "PSU", name: "Acer 550W", spec: "80+ Bronze" },
    ],
  },
  {
    title: "Desk peripherals",
    items: [
      { label: "Monitor", name: "Skyworth F24G30F GT", spec: '24" · 240 Hz' },
      { label: "Mount", name: "Inplay monitor arm" },
      { label: "Light", name: "Monitor light bar" },
      { label: "Keyboard", name: "ND63 Pro", spec: "Hall effect · white" },
      { label: "Mouse", name: "MCHOSE L7 Pro", spec: "PAW3395 sensor" },
      {
        label: "Mousepad",
        name: "ATK Dream anime mousepad",
        spec: "490 × 420 × 4 mm",
      },
      { label: "IEMs", name: "Moondrop Chu 2", spec: "10 mm dynamic driver" },
      { label: "Webcam", name: "Rapoo webcam" },
    ],
  },
  {
    title: "Editor & software",
    items: [
      { label: "Editor", name: "VS Code" },
      { label: "Theme", name: "Tokyo Night Storm" },
      { label: "Font", name: "Consolas", spec: "VS Code default" },
      { label: "Terminal", name: "PowerShell" },
      { label: "OS", name: "Windows 11" },
    ],
  },
]
