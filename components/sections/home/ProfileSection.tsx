import Image from "next/image"
import { Suspense } from "react"
import NowStrip, { getTrack } from "./NowStrip"
import HeroRig from "./HeroRig"
import Link from "next/link"

import {
  DownloadSimpleIcon,
  GithubLogoIcon,
  LinkedinLogoIcon,
  EnvelopeSimpleIcon,
  MapPinIcon,
  BriefcaseIcon,
  CodeIcon,
} from "@phosphor-icons/react/dist/ssr"
import { getProfile } from "@/lib/services/queries"
import { TECH_CONFIG } from "@/lib/constants/tech-data"
import StaggerWrapper from "@/components/motion/StaggerWrapper"
import { StaggerItem } from "@/components/motion/StaggerItem"

export default async function ProfileSection() {
  const profile = await getProfile()

  if (!profile) return null

  return (
    <div className="space-y-8">
      {/* Header & Socials */}
      <section className="space-y-6 md:space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-3 md:space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              {profile.headline}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-muted-foreground md:text-base">
              <span className="flex items-center gap-1.5">
                <MapPinIcon size={18} weight="bold" className="text-primary" />
                {profile.location}
              </span>
              {/* Dot is hidden on mobile to prevent weird wrapping */}
              <span className="hidden text-border md:block">•</span>
              <span className="flex items-center gap-1.5">
                <BriefcaseIcon
                  size={18}
                  weight="bold"
                  className="text-primary"
                />
                {profile.workStatus}
              </span>
            </div>
          </div>

          {/* Social Icons: Now aligned left on mobile, right on desktop */}
          <div className="flex items-center gap-2 md:justify-end">
            <SocialLink
              href={profile.socials.github}
              label="GitHub"
              icon={<GithubLogoIcon size={22} />}
            />
            <SocialLink
              href={profile.socials.linkedin}
              label="LinkedIn"
              icon={<LinkedinLogoIcon size={22} />}
            />
            <SocialLink
              href={profile.socials.email}
              label="Email"
              icon={<EnvelopeSimpleIcon size={22} />}
            />
            <Link
              href="/Rashid_Visda_Resume.pdf"
              download
              aria-label="Download resume"
              className="flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium transition-all hover:bg-neutral-100 hover:text-primary dark:text-white dark:hover:bg-neutral-800 dark:hover:text-primary"
            >
              <DownloadSimpleIcon size={18} weight="bold" />
              <span className="hidden sm:inline">Resume</span>
            </Link>
          </div>
        </div>
        {/* Bio: Adjusted line-height for better mobile readability */}
        <div className="@container">
          <div className="grid grid-cols-1 items-center gap-x-6 gap-y-8 @3xl:grid-cols-[minmax(0,1fr)_27rem]">
            <div className="space-y-6">
              <p className="max-w-[70ch] text-base leading-relaxed text-muted-foreground md:text-lg md:leading-8">
                {profile.bio}
              </p>
              <Suspense fallback={null}>
                <NowStrip />
              </Suspense>
            </div>
            <Link
              href="/uses"
              className="group mx-auto block w-full max-w-md rounded-lg text-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground @3xl:-mt-4"
            >
              <Suspense fallback={<HeroRig />}>
                <LiveHeroRig />
              </Suspense>
              <span className="underline-offset-4 group-hover:underline">
                Take my rig apart
              </span>
            </Link>
          </div>
        </div>
      </section>

      <hr className="border-border" />

      {/* Tech Stack */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <CodeIcon className="size-6 text-primary" />
          <h2 className="text-lg font-bold tracking-widest uppercase">
            Technical Stack
          </h2>
        </div>
        <StaggerWrapper
          delayStep={0.05}
          className="flex flex-wrap gap-3 md:gap-4"
        >
          {profile.skills?.map((skill: string) => (
            <StaggerItem key={skill}>
              <SkillBadge name={skill} />
            </StaggerItem>
          ))}
        </StaggerWrapper>
      </section>
    </div>
  )
}

async function LiveHeroRig() {
  return <HeroRig track={await getTrack()} />
}

function SocialLink({
  href,
  label,
  icon,
}: {
  href: string
  label: string
  icon: React.ReactNode
}) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="flex h-10 w-10 items-center justify-center rounded-lg border border-border transition-all hover:bg-neutral-100 hover:text-primary dark:text-white dark:hover:bg-neutral-800 dark:hover:text-primary"
    >
      {icon}
    </Link>
  )
}

function SkillBadge({ name }: { name: string }) {
  const config = TECH_CONFIG[name] || {
    color: "bg-muted text-muted-foreground border-border",
    slug: name.toLowerCase(),
  }
  return (
    <div
      className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${config.color}`}
    >
      <Image
        unoptimized
        width={16}
        height={16}
        src={`https://cdn.simpleicons.org/${config.slug}/currentColor`}
        alt=""
        className="size-4"
      />
      {name}
    </div>
  )
}
