import type { ReactNode } from "react"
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
export const ecosystemContent = browserCollections.ecosystem.createClientLoader({ id: "ecosystem", component: body })
export const blogContent = browserCollections.blog.createClientLoader({ id: "blog", component: body })
