import { lazy, type ReactNode } from "react"
import { blogContent, ecosystemContent, policyContent } from "./content-collections.ts"

// Browser side of the collections: each page's compiled MDX is its own lazily loaded chunk. Route loaders `preload`
// the page so it renders without suspending; components render it with `useContent`.

type Collection = typeof policyContent
export type ContentEntry = NonNullable<ReturnType<Collection["get"]>>

/** A collection's pages for routes, by their path in the collection: `preload` in the loader, `useContent` to render. */
export function contentLoader<Props = undefined>(
  collection: Collection,
  render: (entry: ContentEntry, props: Props) => ReactNode
) {
  const entryAt = (path: string) => {
    const entry = collection.get(path)
    if (entry === undefined) throw new Error(`No content at ${path}`)
    return entry
  }
  return {
    preload: (path: string) => entryAt(path).preload(),
    useContent: (path: string, ...props: Props extends undefined ? [] : [props: Props]) =>
      render(entryAt(path), props[0] as Props)
  }
}

// Policies, case studies and posts render with the docs' Fumadocs components; they load with the page, not with
// every route.
const ProseBody = lazy(() => import("../features/content/prose-body.tsx"))
const prose = (entry: ContentEntry) => <ProseBody Body={entry.body} />

export const policyLoader = contentLoader(policyContent, prose)
export const ecosystemLoader = contentLoader(ecosystemContent, prose)
export const blogLoader = contentLoader(blogContent, prose)
