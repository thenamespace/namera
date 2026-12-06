import { llms, loader } from "fumadocs-core/source"
import { toFumadocsSource } from "fumadocs-mdx/runtime/server"
import { blog, docs, ecosystem, policies } from "../../.source/server.ts"

// Server only: routes use these inside server functions and server routes, so they never reach the browser bundle.
// Page bodies reach the browser through `content.tsx`.

export const docsSource = loader({ source: docs.toFumadocsSource(), baseUrl: "/docs" })
export const policySource = loader({ source: toFumadocsSource(policies, []), baseUrl: "/policies" })
export const ecosystemSource = loader({ source: toFumadocsSource(ecosystem, []), baseUrl: "/ecosystem" })
export const blogSource = loader({ source: toFumadocsSource(blog, []), baseUrl: "/blog" })

/** `llms.txt`, `llms-full.txt` and the `.md` twin of every docs page. */
export const docsLlms = llms(docsSource, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})\n\n${await page.data.getText("processed")}`
})
