import Link from "next/link"
import { getProfile } from "@/lib/services/queries"

export default async function IntroSection() {
  const profile = await getProfile()
  if (!profile) return null

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">About</h1>
        <p className="text-muted-foreground">
          The longer version, minus the résumé formatting.
        </p>
      </div>
      <hr className="border-border" />
      <div className="max-w-[56ch] space-y-6 text-lg leading-relaxed text-pretty text-muted-foreground [&>p:first-child]:text-xl [&>p:first-child]:text-foreground">
        {profile.about?.map((paragraph: string, index: number) => (
          <p key={index}>{paragraph}</p>
        ))}
        <div className="pt-4">
          <p className="pb-6 text-base">
            Curious what all this gets built on?{" "}
            <Link
              href="/uses"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              See my setup
            </Link>
            .
          </p>
          <p className="font-medium text-foreground italic">Best regards,</p>
          <p className="text-2xl font-bold tracking-tighter text-primary">
            RVisda
          </p>
        </div>
      </div>
    </section>
  )
}
