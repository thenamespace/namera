import { createFileRoute, Link } from "@tanstack/react-router"
import { demosIn, groups, sections } from "../features/catalog/catalog.ts"
import { DocPage } from "../features/docs/doc-page.tsx"

export const Route = createFileRoute("/")({ component: Overview })

/** The tools marketing reaches for most, one click from the start. */
const QUICK = [
  { section: "social", slug: "blog-covers", title: "Make a blog cover", note: "1200 × 630, dark editorial style" },
  { section: "social", slug: "og-images", title: "Link previews", note: "OG images for every page" },
  { section: "social", slug: "posts", title: "Social posts", note: "Launch, changelog, stat and quote cards" },
  { section: "brand", slug: "logo", title: "Download the logo", note: "Every lockup as SVG or PNG" },
  { section: "3d", slug: "art-studio", title: "Art library", note: "Rendered objects and patterns" },
  { section: "social", slug: "banners", title: "Banners and headers", note: "X, LinkedIn, GitHub, YouTube" }
] as const

function Overview() {
  return (
    <DocPage
      eyebrow="Namera UI kit"
      title={
        <>
          Everything Namera <em>is</em> made of.
        </>
      }
      lede="Brand and marketing assets to export, and the design system the product is built from."
    >
      <section className="grid gap-5">
        <h2 className="m-0 font-sans text-title font-medium text-fg-1">Start here</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK.map((tool) => (
            <Link
              key={tool.slug}
              to="/$section/$slug"
              params={{ section: tool.section, slug: tool.slug }}
              className="group grid gap-1.5 rounded-2xl p-5 no-underline shadow-hairline transition-shadow duration-(--duration-base) hover:shadow-[inset_0_0_0_1px_var(--line-3)]"
            >
              <span className="flex items-center justify-between text-[15px] font-medium text-fg-1">
                {tool.title}
                <span aria-hidden="true" className="text-fg-3 transition-transform group-hover:translate-x-0.5">→</span>
              </span>
              <span className="text-[13px] text-fg-3">{tool.note}</span>
            </Link>
          ))}
        </div>
      </section>

      {groups.map((group) => (
        <section key={group.id} className="grid gap-5">
          <div className="grid gap-1">
            <h2 className="m-0 font-sans text-title font-medium text-fg-1">{group.title}</h2>
            <p className="m-0 text-[14px] text-fg-3">{group.description}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {sections.filter((section) => section.group === group.id).map((section) => (
              <Link
                key={section.id}
                to="/$section"
                params={{ section: section.id }}
                className="grid content-start gap-2 rounded-2xl p-5 no-underline shadow-hairline transition-shadow duration-(--duration-base) hover:shadow-[inset_0_0_0_1px_var(--line-3)]"
              >
                <span className="text-[15px] font-medium text-fg-1">{section.title}</span>
                <span className="text-[13px] leading-relaxed text-fg-3">{section.description}</span>
                <span className="font-mono text-label text-fg-4 uppercase tabular-nums">
                  {demosIn(section.id).length} pages
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </DocPage>
  )
}
