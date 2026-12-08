import { Icon } from "@namera-ai/ui/icons/icon"
import { ArrowUpRightIcon } from "@namera-ai/ui/icons/set"
import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { IndexShell } from "../../features/content/article.tsx"
import { Tag } from "../../features/content/tag.tsx"
import { seo } from "../../lib/seo.ts"
import { ecosystemSource, policySource } from "../../lib/source.ts"

const listProjects = createServerFn({ method: "GET" }).handler(() =>
  ecosystemSource.getPages().map((page) => ({
    url: page.url,
    title: page.data.title,
    tagline: page.data.tagline,
    category: page.data.category,
    status: page.data.status,
    site: page.data.url,
    chains: page.data.chains,
    logo: page.data.logo,
    icon: page.data.icon,
    // A policy links to its page once the registry has one.
    policies: page.data.policies.map((slug) => ({ slug, published: policySource.getPage([slug]) !== undefined }))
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

const STATUS = { live: "Live", beta: "Beta", hackathon: "Hackathon" } as const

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
      <ul className="m-0 grid list-none gap-6 p-0">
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
    <article className="group relative grid overflow-hidden rounded-[24px] bg-ink-0 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-hairline md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      {/* The product's mark as a 3D object, on its own stage. */}
      <Link
        to={project.url}
        tabIndex={-1}
        aria-hidden="true"
        className="relative grid min-h-[300px] place-items-center overflow-hidden bg-black md:min-h-[420px]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(55%_55%_at_50%_45%,rgb(255_255_255/0.05),transparent_70%)]" />
        {project.icon === undefined ?
          (project.logo !== undefined && <img src={project.logo} alt="" width={120} height={120} />) :
          (
            <img
              src={project.icon}
              alt=""
              width={360}
              height={360}
              loading="lazy"
              decoding="async"
              // The render sits on near-black; lighten and a soft mask let it melt into the stage with no visible edge.
              className="relative size-[min(360px,80%)] mix-blend-lighten [mask-image:radial-gradient(closest-side,#000_72%,transparent)] transition-transform duration-700 ease-(--ease-glide) group-hover:scale-[1.03]"
            />
          )}
      </Link>

      <div className="grid content-between gap-10 p-7 md:p-10">
        <div className="grid gap-6">
          <div className="flex flex-wrap items-center gap-3">
            {project.logo !== undefined && (
              <span className="grid size-10 place-items-center rounded-xl bg-white">
                <img src={project.logo} alt="" width={24} height={24} />
              </span>
            )}
            <h2 className="m-0 text-[28px] leading-none font-medium tracking-[-0.035em] text-fg-1">
              <Link to={project.url} className="no-underline focus-visible:focus-ring">{project.title}</Link>
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] text-fg-2 shadow-hairline">
              <i
                className={project.status === "live"
                  ? "size-1.5 rounded-full bg-allow"
                  : "size-1.5 rounded-full bg-warn"}
              />
              {STATUS[project.status]}
            </span>
          </div>
          <p className="m-0 max-w-[52ch] text-[17px] leading-relaxed text-fg-2">{project.tagline}</p>
          <dl className="m-0 grid gap-4 border-t border-line-1 pt-6 sm:grid-cols-[120px_minmax(0,1fr)]">
            <dt className="font-mono text-label text-fg-3 uppercase">Category</dt>
            <dd className="m-0 text-[14px] text-fg-1 capitalize">{project.category}</dd>
            <dt className="font-mono text-label text-fg-3 uppercase">Chains</dt>
            <dd className="m-0 flex flex-wrap gap-1.5">
              {project.chains.map((chain) => <Tag key={chain}>{chain}</Tag>)}
            </dd>
            {project.policies.length > 0 && (
              <>
                <dt className="font-mono text-label text-fg-3 uppercase">Policies</dt>
                <dd className="m-0 flex flex-wrap gap-1.5">
                  {project.policies.map((policy) =>
                    policy.published ?
                      (
                        <Link
                          key={policy.slug}
                          to="/policies/$slug"
                          params={{ slug: policy.slug }}
                          className="no-underline"
                        >
                          <Tag className="transition-colors hover:text-fg-1">{policy.slug}</Tag>
                        </Link>
                      ) :
                      <Tag key={policy.slug}>{policy.slug}</Tag>
                  )}
                </dd>
              </>
            )}
          </dl>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            to={project.url}
            className="group/story inline-flex items-center gap-1.5 text-[15px] font-medium text-fg-1 no-underline focus-visible:focus-ring"
          >
            Read the story
            <span aria-hidden="true" className="text-fg-3 transition-transform group-hover/story:translate-x-0.5">
              ›
            </span>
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
      </div>
    </article>
  )
}
