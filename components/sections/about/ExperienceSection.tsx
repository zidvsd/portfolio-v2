import { getExperience } from "@/lib/services/queries"
import {
  BriefcaseIcon,
  GraduationCapIcon,
  MapPinIcon,
} from "@phosphor-icons/react/dist/ssr"
import Image from "next/image"
import InView from "@/components/motion/InView"

export default async function ExperienceSection() {
  const experiences = await getExperience()

  return (
    <>
      <Timeline
        title="Work Experience"
        description="My professional journey."
        icon={<BriefcaseIcon size={24} weight="duotone" />}
        items={experiences.filter((exp: any) => exp.type === "work")}
      />

      <hr className="border-border" />

      <Timeline
        title="Education"
        description="My educational journey."
        icon={<GraduationCapIcon size={24} weight="duotone" />}
        items={experiences.filter((exp: any) => exp.type === "education")}
      />
    </>
  )
}

function Timeline({
  title,
  description,
  icon,
  items,
}: {
  title: string
  description: string
  icon: React.ReactNode
  items: any[]
}) {
  return (
    <section className="space-y-8">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <span className="text-primary">{icon}</span>
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {/* The rail runs behind the logos and fills as the list scrolls by. */}
      <ol className="scroll-rail relative ml-6 space-y-12 border-l-2 sm:ml-7">
        {items.map((item) => (
          <TimelineItem key={item._id} item={item} />
        ))}
      </ol>
    </section>
  )
}

function TimelineItem({ item }: { item: any }) {
  const cleanLogo = item.logo?.replace(/^\//, "")

  return (
    <li className="relative min-h-14 pl-10 sm:pl-14">
      <div className="absolute top-0 -left-6 flex size-12 -translate-x-px items-center justify-center overflow-hidden rounded-lg border bg-background sm:-left-7 sm:size-14">
        {item.logo ? (
          <Image
            src={`/icons/experiences/${cleanLogo}`}
            alt={`${item.company} logo`}
            width={56}
            height={56}
            className="object-contain p-1"
          />
        ) : (
          <BriefcaseIcon size={28} className="text-muted-foreground" />
        )}
      </div>

      <InView className="grid gap-x-8 gap-y-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h3 className="text-xl leading-tight font-bold tracking-tight">
            {item.title}
          </h3>
          <p className="text-lg font-medium text-primary">{item.company}</p>
        </div>

        <div className="text-sm text-muted-foreground sm:pt-0.5 sm:text-right">
          <p className="font-medium text-foreground tabular-nums">
            {item.startDate} — {item.endDate}
          </p>
          <p className="flex items-center gap-1 sm:justify-end">
            <MapPinIcon size={16} />
            {item.location} {item.mode && `• ${item.mode}`}
          </p>
        </div>

        {item.responsibilities?.length > 0 && (
          <ul className="max-w-[65ch] list-disc space-y-2 pl-4 text-sm leading-relaxed text-muted-foreground marker:text-chart-2 sm:col-span-2">
            {item.responsibilities.map((resp: string, i: number) => (
              <li key={i}>{resp}</li>
            ))}
          </ul>
        )}
      </InView>
    </li>
  )
}
