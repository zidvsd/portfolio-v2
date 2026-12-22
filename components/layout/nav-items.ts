import {
  ArticleIcon,
  CircleIcon,
  CodeIcon,
  DesktopTowerIcon,
  EnvelopeIcon,
  HouseIcon,
  LayoutIcon,
  TrophyIcon,
  UserIcon,
  type Icon,
} from "@phosphor-icons/react"
import navs from "@/lib/json/navs.json"

const IconMap: Record<string, Icon> = {
  HouseIcon,
  UserIcon,
  TrophyIcon,
  CodeIcon,
  ArticleIcon,
  LayoutIcon,
  EnvelopeIcon,
  DesktopTowerIcon,
}

/** navs.json with its icons resolved. Every nav layout renders this list. */
export const NAV_ITEMS = navs.map((nav) => ({
  ...nav,
  Icon: IconMap[nav.icon] ?? CircleIcon,
}))

export const isActiveNav = (href: string, pathname: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href)
