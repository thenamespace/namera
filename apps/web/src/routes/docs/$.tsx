import { createFileRoute, notFound, redirect } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { useFumadocsLoader } from "fumadocs-core/source/client"
import { docsContent } from "../../features/docs/docs-content.tsx"
import { DocsShell } from "../../features/docs/docs-shell.tsx"
import { seo } from "../../lib/seo.ts"
import { docsSource } from "../../lib/source.ts"

const loadDocsPage = createServerFn({ method: "GET" })
  .validator((slugs: Array<string>) => slugs)
  .handler(async ({ data: slugs }) => {
    const page = docsSource.getPage(slugs)
    if (page === undefined) throw notFound()
    return {
      path: page.path,
      url: page.url,
      title: page.data.title,
      description: page.data.description,
      pageTree: await docsSource.serializePageTree(docsSource.getPageTree())
    }
  })

export const Route = createFileRoute("/docs/$")({
  loader: async ({ params }) => {
    const slugs = (params._splat ?? "").split("/").filter(Boolean)
    // There is no docs landing: `/docs` opens the SDK overview.
    if (slugs.length === 0) throw redirect({ to: "/docs/$", params: { _splat: "sdk" }, statusCode: 308 })
    const data = await loadDocsPage({ data: slugs })
    await docsContent.preload(data.path)
    return data
  },
  head: ({ loaderData }) =>
    loaderData === undefined
      ? {}
      : seo({ title: loaderData.title, description: loaderData.description, path: loaderData.url }),
  component: DocsPage
})

function DocsPage() {
  const { path, url, pageTree } = useFumadocsLoader(Route.useLoaderData())
  return <DocsShell tree={pageTree}>{docsContent.useContent(path, { url })}</DocsShell>
}
