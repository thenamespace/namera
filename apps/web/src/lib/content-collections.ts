import { defineCollections } from "fumadocs-mdx/macro"

/*
 * The browser's view of the content: each page's compiled body, loaded when the page is rendered. No schemas: the
 * server validates frontmatter (src/lib/collections.ts) and route loaders pass the fields a page shows. Entries are
 * keyed by their path in the collection, as the server's `page.path`.
 */

export const docsContent = defineCollections({ type: "doc", dir: "content/docs" })
export const policyContent = defineCollections({ type: "doc", dir: "content/policies" })
export const ecosystemContent = defineCollections({ type: "doc", dir: "content/ecosystem" })
export const blogContent = defineCollections({ type: "doc", dir: "content/blog" })
