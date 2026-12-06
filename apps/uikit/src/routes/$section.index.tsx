import { createFileRoute, Link, notFound } from "@tanstack/react-router"
import { type DemoModule, demosIn, sectionById } from "../features/catalog/catalog.ts"
import { DocPage } from "../features/docs/doc-page.tsx"

export const Route = createFileRoute("/$section/")({
  loader: async ({ params }) => {
    const section = sectionById(params.section)
    if (section === undefined) throw notFound()
    const items = demosIn(section.id)
    // A single-page section is its page.
    const page: DemoModule | undefined = section.single === true ? await items[0]?.load() : undefined
    return { section, items, page }
  },
  component: SectionIndex
})

function SectionIndex() {
  const { section, items, page } = Route.useLoaderData()
  if (page !== undefined) {
    const Page = page.default
    return (
      <DocPage title={page.meta?.title ?? section.title} lede={page.meta?.description ?? section.description}>
        <Page />
      </DocPage>
    )
  }
  return (
    <DocPage eyebrow="Section" title={section.title} lede={section.description}>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((demo) => (
          <Link
            key={demo.slug}
            to="/$section/$slug"
            params={{ section: demo.section, slug: demo.slug }}
            className="rounded-xl px-4 py-3 font-sans text-fg-2 shadow-hairline transition-colors duration-(--duration-fast) hover:bg-ink-2 hover:text-fg-1"
          >
            {demo.title}
          </Link>
        ))}
      </div>
    </DocPage>
  )
}
