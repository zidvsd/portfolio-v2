import { Metadata } from "next"
import { getRepoDetails } from "@/lib/services/github"
import { notFound } from "next/navigation"
import { MY_PROJECTS } from "@/lib/constants/projects-config"
import ProjectDetail from "@/components/ProjectDetail"
import {
  breadcrumbJsonLd,
  pageMetadata,
  PERSON_JSON_LD,
  SITE_URL,
} from "@/lib/seo"
import JsonLd from "@/components/JsonLd"

interface ProjectDetailPageProps {
  params: Promise<{ projectId: string }>
}

export const generateMetadata = async ({
  params,
}: ProjectDetailPageProps): Promise<Metadata> => {
  const { projectId } = await params
  const repo = await getRepoDetails(projectId)

  if (!repo) {
    return {
      title: "Project Not Found",
      description: "The requested project could not be found.",
      robots: { index: false },
    }
  }

  const config = MY_PROJECTS.find((p) => p.slug === projectId)
  const name = config?.name || repo.name

  return pageMetadata({
    title: `${name}: Project Case Study`,
    description:
      repo.description ||
      `${name}, a full-stack web development project by Rashid Visda built with React and Next.js.`,
    path: `/projects/${projectId}`,
    image: config?.image,
    // Any repo name resolves here; only the curated projects belong in search.
    noIndex: !config,
  })
}

const ProjectDetailPage = async ({ params }: ProjectDetailPageProps) => {
  const { projectId } = await params
  if (!projectId) notFound()

  const projectConfig = MY_PROJECTS.find((p) => p.slug === projectId)
  const githubData = await getRepoDetails(projectId)

  if (!githubData) notFound()

  const name = projectConfig?.name || githubData.name || "Project Details"
  const path = `/projects/${projectId}`
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareSourceCode",
        name,
        description: githubData.description ?? undefined,
        url: `${SITE_URL}${path}`,
        codeRepository: githubData.githubUrl,
        programmingLanguage: githubData.language ?? undefined,
        image: projectConfig?.image && `${SITE_URL}${projectConfig.image}`,
        dateCreated: githubData.created_at,
        author: PERSON_JSON_LD,
      },
      breadcrumbJsonLd([
        { name: "Projects", path: "/projects" },
        { name, path },
      ]),
    ],
  }

  return (
    <div>
      <JsonLd data={jsonLd} />
      <ProjectDetail
        {...githubData}
        name={name}
        slug={projectId}
        image={projectConfig?.image}
      />
    </div>
  )
}

export default ProjectDetailPage
