import { lazy } from "react"
import browserCollections from "../../../.source/browser.ts"

// The route loader preloads pages through this module, so it ships with every page: the page view, with Fumadocs
// UI, loads on its own.
const DocsPageView = lazy(() => import("./docs-page.tsx"))

export interface DocsContentProps {
  readonly url: string
}

/** A docs page's compiled MDX, loaded on demand, rendered in the page view. */
export const docsContent = browserCollections.docs.createClientLoader<DocsContentProps>({
  id: "docs",
  component: ({ default: Body, toc, frontmatter }, { url }) => (
    <DocsPageView
      Body={Body}
      toc={toc}
      title={frontmatter.title}
      description={frontmatter.description}
      prompt={frontmatter.prompt}
      url={url}
    />
  )
})
