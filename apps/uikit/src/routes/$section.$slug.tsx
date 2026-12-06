import { createFileRoute, notFound } from "@tanstack/react-router"
import { findDemo, sectionById } from "../features/catalog/catalog.ts"
import { DocPage } from "../features/docs/doc-page.tsx"

export const Route = createFileRoute("/$section/$slug")({
  loader: async ({ params }) => {
    const section = sectionById(params.section)
    const entry = findDemo(params.section, params.slug)
    if (section === undefined || entry === undefined) throw notFound()
    const module = await entry.load()
    return { section, entry, Demo: module.default, meta: module.meta }
  },
  component: DemoPage
})

function DemoPage() {
  const { section, entry, Demo, meta } = Route.useLoaderData()
  return (
    <DocPage eyebrow={section.title} title={meta?.title ?? entry.title} lede={meta?.description}>
      <Demo />
    </DocPage>
  )
}
