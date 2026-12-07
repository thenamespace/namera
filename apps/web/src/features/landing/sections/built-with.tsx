import { Link } from "@tanstack/react-router"
import { Section } from "../primitives.tsx"

/** Products built on Namera, each linking to its case study at /ecosystem/<slug>. */
const PROJECTS = [
  {
    slug: "bluechip",
    name: "bluechip",
    logo: "/ecosystem/bluechip/logo.svg",
    category: "Trading",
    description: "AI agents trade tokenized US stocks from your own account, inside limits you lock with Face ID.",
    chains: ["Base"]
  }
] as const

export function BuiltWith() {
  return (
    <Section className="grid gap-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="grid gap-3">
          <h2 className="m-0 text-[clamp(30px,3.4vw,44px)] leading-[1.06] font-medium tracking-[-0.045em] text-fg-1">
            Built with Namera
          </h2>
          <p className="m-0 max-w-[48ch] text-[16px] leading-relaxed text-fg-3">
            Products where agents move real money, inside limits their users set.
          </p>
        </div>
        <Link
          to="/ecosystem"
          className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-fg-2 transition-colors hover:text-fg-1"
        >
          See all projects
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">›</span>
        </Link>
      </div>
      <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {PROJECTS.map((project) => (
          <li key={project.slug}>
            <Link
              to="/ecosystem/$slug"
              params={{ slug: project.slug }}
              className="group grid h-full content-between gap-10 rounded-[20px] bg-ink-0 p-6 no-underline shadow-hairline transition-colors duration-(--duration-base) hover:bg-ink-1 focus-visible:focus-ring"
            >
              <div className="grid gap-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="grid size-12 place-items-center rounded-xl bg-ink-1 shadow-hairline">
                    <img src={project.logo} alt="" width={28} height={28} loading="lazy" decoding="async" />
                  </span>
                  <span className="font-mono text-label text-fg-3 uppercase">{project.category}</span>
                </div>
                <div className="grid gap-2">
                  <span className="text-[20px] font-medium tracking-[-0.03em] text-fg-1">{project.name}</span>
                  <p className="m-0 text-[15px] leading-relaxed text-fg-3">{project.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex gap-1.5">
                  {project.chains.map((chain) => (
                    <span key={chain} className="rounded-md px-2 py-0.5 text-[12px] text-fg-2 shadow-hairline">
                      {chain}
                    </span>
                  ))}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-fg-1">
                  Read the story
                  <span aria-hidden="true" className="text-fg-3 transition-transform group-hover:translate-x-0.5">
                    ›
                  </span>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}
