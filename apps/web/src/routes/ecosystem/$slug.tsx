import { buttonVariants } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ArrowUpRightIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { createFileRoute, Link, notFound } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { type ReactNode, useEffect } from "react"
import { AgentDirective } from "../../features/content/agent-directive.tsx"
import { Footer } from "../../features/shell/footer.tsx"
import { GitHubMark } from "../../features/shell/github-mark.tsx"
import { track, trackView } from "../../lib/analytics/client.ts"
import { ecosystemContent } from "../../lib/content.tsx"
import { seo } from "../../lib/seo.ts"
import { absoluteUrl } from "../../lib/site.ts"
import { ecosystemSource } from "../../lib/source.ts"
import { breadcrumbs, graph, organizationId, websiteId } from "../../lib/structured-data.ts"

const loadProject = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(({ data: slug }) => {
    const page = ecosystemSource.getPage([slug])
    if (page === undefined) throw notFound()
    const { title, tagline, category, url: site, logo, cover, repo, demo, x } = page.data
    return { path: page.path, url: page.url, slug, title, tagline, category, site, logo, cover, repo, demo, x }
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
      : seo({
        title: loaderData.title,
        description: loaderData.tagline,
        path: loaderData.url,
        keywords: [loaderData.title, `${loaderData.category} with AI agents`, "built with Namera"],
        // The cover is the story's share image; the page itself leads with the story.
        ...(loaderData.cover === undefined ? {} : { image: loaderData.cover }),
        type: "article",
        jsonLd: graph(
          {
            "@type": "Article",
            "@id": `${absoluteUrl(loaderData.url)}#article`,
            headline: `${loaderData.title}: ${loaderData.tagline}`,
            url: absoluteUrl(loaderData.url),
            publisher: { "@id": organizationId },
            about: { "@type": "SoftwareApplication", name: loaderData.title, url: loaderData.site },
            isPartOf: { "@id": websiteId }
          },
          breadcrumbs([["Ecosystem", "/ecosystem"], [loaderData.title, loaderData.url]])
        )
      }),
  component: ProjectPage
})

function PlayGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
      <path d="M4.5 3.2v9.6L12.5 8z" fill="currentColor" />
    </svg>
  )
}

function XGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.96 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z"
      />
    </svg>
  )
}

function ProjectPage() {
  const project = Route.useLoaderData()
  useEffect(
    () => trackView("ecosystem_project_viewed", { slug: project.slug, category: project.category }),
    [project.slug, project.category]
  )
  const links: ReadonlyArray<
    readonly [href: string | undefined, label: string, icon: ReactNode, link: "github" | "demo" | "x"]
  > = [
    [project.repo, "GitHub", <GitHubMark key="github" className="size-3.5" />, "github"],
    [project.demo, "Watch the demo", <PlayGlyph key="demo" />, "demo"],
    [project.x, "X", <XGlyph key="x" />, "x"]
  ]
  return (
    <>
      <main id="main" className="mx-auto w-full max-w-4xl px-5 pt-14 pb-28 sm:px-8">
        <Link
          to="/ecosystem"
          className="inline-flex items-center gap-1.5 text-[14px] text-fg-3 no-underline transition-colors hover:text-fg-1"
        >
          <span aria-hidden="true">‹</span> Ecosystem
        </Link>

        <AgentDirective markdownUrl={`${project.url}.md`} />
        <header className="mt-10 grid gap-6">
          <div className="flex items-center gap-4">
            {project.logo !== undefined && (
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white">
                <img src={project.logo} alt="" width={32} height={32} />
              </span>
            )}
            <h1 className="m-0 font-sans text-[clamp(36px,5vw,56px)] leading-none font-medium tracking-[-0.045em] text-fg-1">
              {project.title}
            </h1>
          </div>
          <p className="m-0 max-w-[60ch] text-[19px] leading-relaxed text-fg-2">{project.tagline}</p>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={project.site}
              onClick={() => track("ecosystem_project_link_clicked", { slug: project.slug, link: "site" })}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: "primary" }), "inline-flex items-center gap-1.5 no-underline")}
            >
              Visit {new URL(project.site).host}
              <Icon icon={ArrowUpRightIcon} size={14} />
            </a>
            {links.map(([href, label, glyph, link]) =>
              href === undefined ?
                null :
                (
                  <a
                    key={label}
                    href={href}
                    onClick={() => track("ecosystem_project_link_clicked", { slug: project.slug, link })}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(buttonVariants(), "inline-flex items-center gap-1.5 no-underline")}
                  >
                    {glyph}
                    {label}
                  </a>
                )
            )}
          </div>
        </header>

        <div className="mt-14">{ecosystemContent.useContent(project.path)}</div>
      </main>
      <Footer />
    </>
  )
}
