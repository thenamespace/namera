import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { IndexShell } from "../../features/content/article.tsx"
import { Tag } from "../../features/content/tag.tsx"
import { seo } from "../../lib/seo.ts"
import { ecosystemSource } from "../../lib/source.ts"

const listProjects = createServerFn({ method: "GET" }).handler(() =>
  ecosystemSource.getPages().map((page) => ({
    url: page.url,
    title: page.data.title,
    tagline: page.data.tagline,
    category: page.data.category,
    status: page.data.status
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
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <Link
            key={project.url}
            to={project.url}
            className="grid content-start gap-3 rounded-2xl p-6 shadow-[inset_0_0_0_1px_var(--line-1)] transition-shadow duration-(--duration-fast) hover:shadow-[inset_0_0_0_1px_var(--line-3)]"
          >
            <span className="font-sans text-title font-medium text-fg-1">{project.title}</span>
            <span className="text-sm leading-relaxed text-fg-2">{project.tagline}</span>
            <div className="flex gap-2">
              <Tag>{project.category}</Tag>
              <Tag>{project.status}</Tag>
            </div>
          </Link>
        ))}
      </div>
    </IndexShell>
  )
}
