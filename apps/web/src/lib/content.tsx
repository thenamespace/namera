import { lazy } from "react"
import browserCollections from "../../.source/browser.ts"

// Browser side of the collections: each page's compiled MDX is its own lazily loaded chunk. Route loaders `preload`
// the page so it renders without suspending; components render it with `useContent`.

// Policies, case studies and posts render with the docs' Fumadocs components; they load with the page, not with
// every route.
const ProseBody = lazy(() => import("../features/content/prose-body.tsx"))
export const policyContent = browserCollections.policies.createClientLoader({
  id: "policies",
  component: ({ default: Body }) => <ProseBody Body={Body} />
})
export const ecosystemContent = browserCollections.ecosystem.createClientLoader({
  id: "ecosystem",
  component: ({ default: Body }) => <ProseBody Body={Body} />
})
export const blogContent = browserCollections.blog.createClientLoader({
  id: "blog",
  component: ({ default: Body }) => <ProseBody Body={Body} />
})
