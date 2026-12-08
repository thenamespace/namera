import { Icon } from "@namera-ai/ui/icons/icon"
import { ArrowUpRightIcon } from "@namera-ai/ui/icons/set"
import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { IndexShell } from "../../features/content/article.tsx"
import { seo } from "../../lib/seo.ts"
import { ecosystemSource } from "../../lib/source.ts"

const listProjects = createServerFn({ method: "GET" }).handler(() =>
  ecosystemSource.getPages().map((page) => ({
    url: page.url,
    title: page.data.title,
    tagline: page.data.tagline,
    site: page.data.url,
    logo: page.data.logo
  }))
)

export const Route = createFileRoute("/ecosystem/")({
  loader: () => listProjects(),
  head: () =>
    seo({
      title: "Ecosystem",
      description: "Products that give AI agents permissions with Namera.",
      path: "/ecosystem"
    }),
  component: EcosystemIndex
})

type Project = Awaited<ReturnType<typeof listProjects>>[number]

function EcosystemIndex() {
  const projects = Route.useLoaderData()
  return (
    <IndexShell
      eyebrow="Ecosystem"
      title={
        <>
          Built <em>with</em> Namera.
        </>
      }
      lede="Products whose agents act inside Namera permissions. Each page shows the policies it uses, as code."
    >
      <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
        {projects.map((project) => (
          <li key={project.url}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </IndexShell>
  )
}

function ProjectCard({ project }: { readonly project: Project }) {
  const host = new URL(project.site).host
  return (
    <article className="grid h-full content-between gap-10 rounded-[24px] p-7 shadow-hairline md:p-8">
      <div className="grid gap-5">
        <div className="flex items-center gap-3">
          {project.logo !== undefined && (
            <span className="grid size-11 place-items-center rounded-xl bg-white">
              <img src={project.logo} alt="" width={26} height={26} />
            </span>
          )}
          <h2 className="m-0 text-[26px] leading-none font-medium tracking-[-0.035em] text-fg-1">{project.title}</h2>
        </div>
        <p className="m-0 max-w-[52ch] text-[16px] leading-relaxed text-fg-2">{project.tagline}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link
          to={project.url}
          className="group inline-flex items-center gap-1.5 text-[15px] font-medium text-fg-1 no-underline focus-visible:focus-ring"
        >
          Read the story
          <span aria-hidden="true" className="text-fg-3 transition-transform group-hover:translate-x-0.5">›</span>
        </Link>
        <a
          href={project.site}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[15px] text-fg-3 no-underline transition-colors hover:text-fg-1 focus-visible:focus-ring"
        >
          {host}
          <Icon icon={ArrowUpRightIcon} size={14} />
        </a>
      </div>
    </article>
  )
}
