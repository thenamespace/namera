import { Link } from "@tanstack/react-router"
import { Section } from "../primitives.tsx"

/** Products built on Namera, each linking to its case study at /ecosystem/<slug>. */
const PROJECTS = [
  {
    slug: "bluechip",
    name: "bluechip",
    logo: "/ecosystem/bluechip/logo.svg"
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
              aria-label={`${project.name}: read the story`}
              className="group relative grid aspect-[4/5] place-items-center overflow-hidden rounded-[24px] bg-black no-underline shadow-hairline transition-shadow duration-(--duration-base) hover:shadow-[inset_0_0_0_1px_var(--line-3)] focus-visible:focus-ring"
            >
              {/* A thin highlight along the top edge. */}
              <span
                aria-hidden="true"
                className="absolute inset-x-[30%] top-0 h-px bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.35),transparent)] transition-opacity duration-(--duration-base) group-hover:opacity-100 sm:opacity-60"
              />
              {/* The product's mark, huge and one colour, bleeding off the left edge; it brightens on hover. */}
              <span
                aria-hidden="true"
                className="absolute top-1/2 -left-[22%] size-[80%] -translate-y-1/2 bg-white opacity-[0.06] transition-opacity duration-(--duration-base) group-hover:opacity-[0.11]"
                style={{ maskImage: `url(${project.logo})`, maskSize: "contain", maskRepeat: "no-repeat" }}
              />
              <span className="relative flex items-center gap-2.5">
                <img src={project.logo} alt="" width={32} height={32} />
                <span className="text-[30px] font-medium tracking-[-0.04em] text-white">{project.name}</span>
              </span>
              {/* Revealed on hover: a soft glow from below and the way in. */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/3 bg-[radial-gradient(60%_100%_at_50%_100%,rgb(255_255_255/0.06),transparent)] opacity-0 transition-opacity duration-(--duration-base) group-hover:opacity-100"
              />
              <span className="absolute bottom-7 inline-flex translate-y-1 items-center gap-1.5 text-[15px] text-fg-2 opacity-0 transition-[opacity,translate] duration-(--duration-base) ease-(--ease-glide) group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                Read more
                <span aria-hidden="true">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}
