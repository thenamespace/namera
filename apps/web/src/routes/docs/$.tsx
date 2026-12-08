import { createFileRoute, notFound, redirect } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { useFumadocsLoader } from "fumadocs-core/source/client"
import { docsLoader } from "../../features/docs/docs-content.tsx"
import { DocsShell } from "../../features/docs/docs-shell.tsx"
import { seo, withMarkdownTwin } from "../../lib/seo.ts"
import { absoluteUrl } from "../../lib/site.ts"
import { docsSource } from "../../lib/source.ts"
import { breadcrumbs, graph, organizationId, websiteId } from "../../lib/structured-data.ts"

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
      prompt: page.data.prompt,
      pageTree: await docsSource.serializePageTree(docsSource.getPageTree())
    }
  })

/** The docs' packages, by their URL segment, as search terms. */
const DOCS_SECTIONS: Record<string, string> = { sdk: "SDK", contracts: "contracts", reference: "API reference" }

export const Route = createFileRoute("/docs/$")({
  loader: async ({ params }) => {
    const slugs = (params._splat ?? "").split("/").filter(Boolean)
    // There is no docs landing: `/docs` opens the SDK overview.
    if (slugs.length === 0) throw redirect({ to: "/docs/$", params: { _splat: "sdk" }, statusCode: 308 })
    const data = await loadDocsPage({ data: slugs })
    await docsLoader.preload(data.path)
    return data
  },
  head: ({ loaderData }) =>
    loaderData === undefined
      ? {}
      : withMarkdownTwin(
        seo({
          title: loaderData.title,
          description: loaderData.description,
          path: loaderData.url,
          keywords: [loaderData.title, `Namera ${DOCS_SECTIONS[loaderData.url.split("/")[2] ?? ""] ?? "docs"}`],
          jsonLd: graph(
            {
              "@type": "TechArticle",
              "@id": `${absoluteUrl(loaderData.url)}#article`,
              headline: loaderData.title,
              ...(loaderData.description === undefined ? {} : { description: loaderData.description }),
              url: absoluteUrl(loaderData.url),
              inLanguage: "en",
              isPartOf: { "@id": websiteId },
              publisher: { "@id": organizationId },
              about: { "@id": absoluteUrl("/#sdk") }
            },
            breadcrumbs([["Docs", "/docs/sdk"], [loaderData.title, loaderData.url]])
          )
        }),
        loaderData.url
      ),
  component: DocsPage
})

function DocsPage() {
  const { path, url, title, description, prompt, pageTree } = useFumadocsLoader(Route.useLoaderData())
  return <DocsShell tree={pageTree}>{docsLoader.useContent(path, { url, title, description, prompt })}</DocsShell>
}
