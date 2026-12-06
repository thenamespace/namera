import { createFileRoute, Link, notFound } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { ArticleShell } from "../../features/content/article.tsx"
import { ButtonLink } from "../../features/content/button-link.tsx"
import { Tag } from "../../features/content/tag.tsx"
import { ecosystemContent } from "../../lib/content.tsx"
import { seo } from "../../lib/seo.ts"
import { ecosystemSource, policySource } from "../../lib/source.ts"

const loadProject = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(({ data: slug }) => {
    const page = ecosystemSource.getPage([slug])
    if (page === undefined) throw notFound()
    const { title, tagline, category, status, url: site, chains } = page.data
    // A policy links to its page once the registry has one.
    const policies = page.data.policies.map((slug) => ({ slug, published: policySource.getPage([slug]) !== undefined }))
    return { path: page.path, url: page.url, title, tagline, category, status, site, chains, policies }
  })

export const Route = createFileRoute("/ecosystem/$slug")({
  loader: async ({ params }) => {
    const data = await loadProject({ data: params.slug })
    await ecosystemContent.preload(data.path)
    return data
  },
  head: ({ loaderData }) =>
    loaderData === undefined
      ? {}
      : seo({ title: loaderData.title, description: loaderData.tagline, path: loaderData.url }),
  component: ProjectPage
})

function ProjectPage() {
  const project = Route.useLoaderData()
  return (
    <ArticleShell
      eyebrow={`Ecosystem · ${project.category}`}
      title={project.title}
      lede={project.tagline}
      meta={
        <div className="grid gap-4">
          <div className="flex flex-wrap gap-2">
            <Tag>{project.status}</Tag>
            {project.chains.map((chain) => <Tag key={chain}>{chain}</Tag>)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 font-mono text-label text-fg-4 uppercase">Policies</span>
            {project.policies.map(({ slug, published }) =>
              published
                ? (
                  <Link
                    key={slug}
                    to="/policies/$slug"
                    params={{ slug }}
                    className="font-mono text-[12.5px] text-fg-1 underline decoration-line-3 underline-offset-4"
                  >
                    {slug}
                  </Link>
                )
                : <span key={slug} className="font-mono text-[12.5px] text-fg-3">{slug}</span>
            )}
          </div>
          <div>
            <ButtonLink href={project.site}>Visit {project.title}</ButtonLink>
          </div>
        </div>
      }
    >
      {ecosystemContent.useContent(project.path)}
    </ArticleShell>
  )
}
