import { loader } from "fumadocs-core/source"
import { blog, docs, ecosystem, policies } from "./collections.ts"

// Server only: routes use these inside server functions and server routes, so they never reach the browser bundle.
// Page bodies reach the browser through `content.tsx`.

export const docsSource = loader({ source: docs.toFumadocsSource(), baseUrl: "/docs" })
export const policySource = loader({ source: policies.toFumadocsSource(), baseUrl: "/policies" })
export const ecosystemSource = loader({ source: ecosystem.toFumadocsSource(), baseUrl: "/ecosystem" })
export const blogSource = loader({ source: blog.toFumadocsSource(), baseUrl: "/blog" })
