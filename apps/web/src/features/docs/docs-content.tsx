import { lazy, use } from "react"
import { docsContent } from "../../lib/content-collections.ts"
import { type ContentEntry, contentLoader } from "../../lib/content.tsx"

// The route loader preloads pages through this module, so it ships with every page: the page view, with Fumadocs
// UI, loads on its own.
const DocsPageView = lazy(() => import("./docs-page.tsx"))

export interface DocsContentProps {
  readonly url: string
  readonly title: string
  readonly description: string | undefined
  readonly prompt: string | undefined
}

function DocsContent({ entry, ...props }: DocsContentProps & { readonly entry: ContentEntry }) {
  // Preloaded by the route, so this resolves without suspending.
  const { toc } = use(entry.load())
  return <DocsPageView Body={entry.body} toc={toc} {...props} />
}

/** A docs page's compiled MDX, loaded on demand, rendered in the page view. */
export const docsLoader = contentLoader<DocsContentProps>(
  docsContent,
  (entry, props) => <DocsContent entry={entry} {...props} />
)
