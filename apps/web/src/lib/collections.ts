import { defineCollections, defineDocs } from "fumadocs-mdx/macro"
import { blogSchema, docsPageSchema, ecosystemSchema, policySchema } from "./schemas.ts"

/*
 * Server only: the four content collections with their frontmatter schemas, loaded up front (`async: false`) so a
 * page's structured data and processed Markdown (llms.txt, the `.md` twins) read synchronously. The browser renders
 * pages from src/lib/content-collections.ts, which leaves the schemas out of its bundle.
 */

export const docs = defineDocs({ dir: "content/docs", docs: { schema: docsPageSchema, async: false } })

export const policies = defineCollections({ type: "doc", dir: "content/policies", schema: policySchema, async: false })

export const ecosystem = defineCollections({
  type: "doc",
  dir: "content/ecosystem",
  schema: ecosystemSchema,
  async: false
})

export const blog = defineCollections({ type: "doc", dir: "content/blog", schema: blogSchema, async: false })
