import { Icon } from "@namera-ai/ui/icons/icon"
import { SearchIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { lazy, Suspense, useCallback, useEffect, useState } from "react"
import { Footer } from "../../features/shell/footer.tsx"
import { track } from "../../lib/analytics/client.ts"
import { seo } from "../../lib/seo.ts"
import { absoluteUrl } from "../../lib/site.ts"
import { ecosystemSource } from "../../lib/source.ts"
import { breadcrumbs, graph, websiteId } from "../../lib/structured-data.ts"
import { ecosystemCategories, type EcosystemCategory } from "../../lib/taxonomy.ts"

const ContentSearch = lazy(() =>
  import("../../features/content/content-search.tsx").then((m) => ({ default: m.ContentSearch }))
)

const listProjects = createServerFn({ method: "GET" }).handler(() =>
  ecosystemSource.getPages().map((page) => ({
    url: page.url,
    title: page.data.title,
    tagline: page.data.tagline,
    category: page.data.category,
    chains: page.data.chains,
    logo: page.data.logo,
    cover: page.data.cover
  }))
)

type Filter = "all" | EcosystemCategory
const isFilter = (value: unknown): value is Filter =>
  value === "all" || ecosystemCategories.includes(value as EcosystemCategory)

export const Route = createFileRoute("/ecosystem/")({
  validateSearch: (search: Record<string, unknown>): { category?: Filter } =>
    isFilter(search["category"]) ? { category: search["category"] } : {},
  loader: () => listProjects(),
  head: () =>
    seo({
      title: "Ecosystem",
      description: "Products that give AI agents permissions with Namera.",
      path: "/ecosystem",
      jsonLd: graph(
        {
          "@type": "CollectionPage",
          "@id": `${absoluteUrl("/ecosystem")}#page`,
          name: "Built with Namera",
          url: absoluteUrl("/ecosystem"),
          isPartOf: { "@id": websiteId }
        },
        breadcrumbs([["Ecosystem", "/ecosystem"]])
      )
    }),
  component: EcosystemIndex
})

type Project = Awaited<ReturnType<typeof listProjects>>[number]

const label = (filter: Filter) => filter.charAt(0).toUpperCase() + filter.slice(1)

function EcosystemIndex() {
  const projects = Route.useLoaderData()
  const { category } = Route.useSearch()
  const [searching, setSearching] = useState(false)
  const [searchMounted, setSearchMounted] = useState(false)
  const openSearch = useCallback(() => {
    setSearchMounted(true)
    setSearching(true)
    track("ecosystem_search_opened", {})
  }, [])
  // "/" opens the ecosystem's search, as on the blog; ⌘K stays the site search.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (event.key !== "/" || target?.closest("input, textarea, [contenteditable]")) return
      event.preventDefault()
      openSearch()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [openSearch])

  // Only categories with projects behind them show.
  const filters: ReadonlyArray<Filter> = [
    "all",
    ...ecosystemCategories.filter((c) => projects.some((project) => project.category === c))
  ]
  const active: Filter = category !== undefined && filters.includes(category) ? category : "all"
  const shown = active === "all" ? projects : projects.filter((project) => project.category === active)

  return (
    <>
      <main id="main" className="mx-auto w-full max-w-7xl px-5 pt-16 pb-28 sm:px-8">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="grid gap-4">
            <h1 className="m-0 font-display text-[clamp(56px,7vw,96px)] leading-none tracking-[-0.01em] text-fg-1">
              Ecosystem
            </h1>
            <p className="m-0 max-w-[52ch] text-[17px] leading-relaxed text-fg-2">
              Products whose agents act inside Namera permissions. Each story shows the policies it uses, as code.
            </p>
          </div>
          <button
            type="button"
            onClick={openSearch}
            className="flex h-10 w-[min(260px,52vw)] cursor-pointer items-center gap-2.5 rounded-xl bg-ink-0 px-3 text-left text-[14px] text-fg-3 shadow-hairline transition-colors hover:text-fg-2 focus-visible:focus-ring"
          >
            <Icon icon={SearchIcon} size={15} />
            Search…
            <kbd className="ml-auto rounded-md bg-ink-2 px-1.5 font-sans text-[11px] text-fg-3">/</kbd>
          </button>
        </header>

        <nav aria-label="Categories" className="mt-12 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Link
              key={filter}
              to="/ecosystem"
              search={filter === "all" ? {} : { category: filter }}
              aria-current={filter === active ? "page" : undefined}
              onClick={() => track("ecosystem_filter_selected", { category: filter })}
              className={cn(
                "rounded-full px-4 py-1.5 text-[14px] no-underline transition-colors focus-visible:focus-ring",
                filter === active ? "bg-fg-1 text-ink-0" : "text-fg-2 shadow-hairline hover:text-fg-1"
              )}
            >
              {label(filter)}
            </Link>
          ))}
        </nav>

        {projects.length === 0 && <p className="mt-16 text-fg-3">The first projects are on their way.</p>}

        <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2">
          {shown.map((project) => <ProjectCard key={project.url} project={project} />)}
        </div>
      </main>
      <Footer />
      {searchMounted && (
        <Suspense fallback={null}>
          <ContentSearch
            open={searching}
            onOpenChange={setSearching}
            label="Search the ecosystem"
            placeholder="Search projects…"
            entries={projects.map((project) => ({
              url: project.url,
              title: project.title,
              meta: label(project.category),
              keywords: [project.tagline, ...project.chains]
            }))}
          />
        </Suspense>
      )}
    </>
  )
}

/** A project as a card, like a blog post's: its cover, then its logo, name and tagline. */
function ProjectCard({ project }: { readonly project: Project }) {
  return (
    <Link to={project.url} className="group grid content-start gap-5 no-underline focus-visible:focus-ring">
      <span className="relative block overflow-hidden rounded-[20px] bg-ink-1 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-hairline after:transition-shadow group-hover:after:shadow-[inset_0_0_0_1px_var(--line-3)]">
        {project.cover !== undefined && (
          <img
            src={project.cover}
            alt=""
            width={1200}
            height={630}
            decoding="async"
            className="aspect-[1200/630] w-full object-cover transition-transform duration-700 ease-(--ease-glide) group-hover:scale-[1.015]"
          />
        )}
      </span>
      <div className="grid gap-3">
        <div className="flex items-center gap-2.5">
          {project.logo !== undefined && (
            <span className="grid size-7 place-items-center rounded-lg bg-white">
              <img src={project.logo} alt="" width={17} height={17} />
            </span>
          )}
          <h2 className="m-0 text-[clamp(22px,2.2vw,28px)] leading-none font-medium tracking-[-0.035em] text-fg-1">
            {project.title}
          </h2>
        </div>
        <p className="m-0 max-w-[56ch] text-[15.5px] leading-relaxed text-fg-2">{project.tagline}</p>
      </div>
    </Link>
  )
}
