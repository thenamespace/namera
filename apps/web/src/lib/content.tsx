import { lazy, type ReactNode } from "react"
import browserCollections from "../../.source/browser.ts"
import { mdxComponents } from "../features/mdx/components.tsx"

// Browser side of the collections: each page's compiled MDX is its own lazily loaded chunk. Route loaders `preload`
// the page so it renders without suspending; components render it with `useContent`.

const body = (
  { default: Body }: {
    readonly default: (props: { readonly components: typeof mdxComponents }) => ReactNode | Promise<ReactNode>
  }
) => <Body components={mdxComponents} />

export const policyContent = browserCollections.policies.createClientLoader({ id: "policies", component: body })
// Case studies and posts render with the docs' Fumadocs components; they load with the page, not with every route.
const ProseBody = lazy(() => import("../features/content/prose-body.tsx"))
export const ecosystemContent = browserCollections.ecosystem.createClientLoader({
  id: "ecosystem",
  component: ({ default: Body }) => <ProseBody Body={Body} />
})
export const blogContent = browserCollections.blog.createClientLoader({
  id: "blog",
  component: ({ default: Body }) => <ProseBody Body={Body} />
})
