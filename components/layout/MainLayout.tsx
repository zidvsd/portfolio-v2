import { cookies } from "next/headers"
import { Toaster } from "sonner"
import MotionWrapper from "../motion/MotionWrapper"
import { getUserSession } from "@/lib/auth/auth-util"
import NavShell from "./NavShell"

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, cookieStore] = await Promise.all([getUserSession(), cookies()])
  const saved = cookieStore.get("nav-layout")?.value

  return (
    <>
      <NavShell
        user={user}
        initialLayout={saved === "top" || saved === "dock" ? saved : "side"}
      >
        <MotionWrapper>{children}</MotionWrapper>
      </NavShell>
      <Toaster position="top-right" richColors={true} />
    </>
  )
}
