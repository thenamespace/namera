import { createFileRoute, notFound } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { ArticleShell } from "../../features/content/article.tsx"
import { Tag } from "../../features/content/tag.tsx"
import { policyContent } from "../../lib/content.tsx"
import { seo } from "../../lib/seo.ts"
import { policySource } from "../../lib/source.ts"

const loadPolicy = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(({ data: slug }) => {
    const page = policySource.getPage([slug])
    if (page === undefined) throw notFound()
    const { title, summary, builder, kind, source, since } = page.data
    return { path: page.path, url: page.url, title, summary, builder, kind, source, since }
  })

export const Route = createFileRoute("/policies/$slug")({
  loader: async ({ params }) => {
    const data = await loadPolicy({ data: params.slug })
    await policyContent.preload(data.path)
    return data
  },
  head: ({ loaderData }) =>
    loaderData === undefined
      ? {}
      : seo({ title: `${loaderData.title} policy`, description: loaderData.summary, path: loaderData.url }),
  component: PolicyPage
})

function PolicyPage() {
  const policy = Route.useLoaderData()
  return (
    <ArticleShell
      eyebrow={`${policy.kind} policy`}
      title={<code className="font-mono text-[0.8em] tracking-[-0.03em]">{policy.builder}</code>}
      lede={policy.summary}
      meta={
        <div className="flex flex-wrap gap-2">
          <Tag>{policy.source === "official" ? "Official" : "Community"}</Tag>
          <Tag>Since {policy.since}</Tag>
        </div>
      }
    >
      {policyContent.useContent(policy.path)}
    </ArticleShell>
  )
}
