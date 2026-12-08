import type { TOCItemType } from "fumadocs-core/toc"
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/spacious/page"
import type { MDXComponents } from "mdx/types"
import { type ReactNode, useEffect } from "react"
import { trackView } from "../../lib/analytics/client.ts"
import { AgentDirective } from "../content/agent-directive.tsx"
import { docsMdxComponents } from "./docs-mdx.tsx"
import { DocsFeedback } from "./feedback.tsx"
import { PageActions } from "./page-actions.tsx"

export interface DocsPageViewProps {
  readonly Body: (props: { readonly components: MDXComponents }) => ReactNode | Promise<ReactNode>
  readonly toc: Array<TOCItemType>
  readonly title: string
  readonly description: string | undefined
  readonly prompt: string | undefined
  readonly url: string
}

/** A docs page: title, description, actions, body and table of contents, drawn by Fumadocs. */
export default function DocsPageView({ Body, description, prompt, title, toc, url }: DocsPageViewProps) {
  const slug = url.replace(/^\/docs\/?/, "")
  useEffect(() => {
    trackView("docs_page_viewed", {
      slug,
      package: slug.split("/")[0] ?? "",
      title,
      is_reference: slug.startsWith("reference")
    })
  }, [slug, title])
  return (
    <DocsPage toc={toc}>
      <AgentDirective markdownUrl={`${url}.md`} />
      <DocsTitle>{title}</DocsTitle>
      <DocsDescription className="mb-2">{description}</DocsDescription>
      <PageActions markdownUrl={`${url}.md`} title={title} description={description} prompt={prompt} />
      <DocsBody>
        <Body components={docsMdxComponents} />
      </DocsBody>
      <DocsFeedback key={slug} slug={slug} />
    </DocsPage>
  )
}
