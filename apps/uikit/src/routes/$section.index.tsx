import { createFileRoute, Link, notFound } from "@tanstack/react-router"
import { demosIn, sectionById } from "../features/catalog/catalog.ts"
import { DocPage } from "../features/docs/doc-page.tsx"

export const Route = createFileRoute("/$section/")({
  loader: ({ params }) => {
    const section = sectionById(params.section)
    if (section === undefined) throw notFound()
    return { section, items: demosIn(section.id) }
  },
  component: SectionIndex
})

function SectionIndex() {
  const { section, items } = Route.useLoaderData()
  return (
    <DocPage eyebrow="Section" title={section.title} lede={section.description}>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((demo) => (
          <Link
            key={demo.slug}
            to="/$section/$slug"
            params={{ section: demo.section, slug: demo.slug }}
            className="rounded-xl px-4 py-3 font-sans text-fg-2 shadow-hairline transition-colors duration-(--duration-fast) hover:bg-white/2 hover:text-fg-1"
          >
            {demo.title}
          </Link>
        ))}
      </div>
    </DocPage>
  )
}
