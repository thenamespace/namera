import { nameraTheme } from "@namera-ai/ui/code/theme"
import { remarkMdxMermaid } from "fumadocs-core/mdx-plugins"
import { defineCollections, defineConfig, defineDocs } from "fumadocs-mdx/config"
import { blogSchema, docsPageSchema, ecosystemSchema, policySchema } from "./src/lib/schemas.ts"

// The four content collections, compiled at build. Schemas validate frontmatter here and never reach the browser;
// processed Markdown is kept for llms.txt and the `.md` twin of every page.

const postprocess = { includeProcessedMarkdown: true }

export const docs = defineDocs({ dir: "content/docs", docs: { schema: docsPageSchema, postprocess } })

export const policies = defineCollections({ type: "doc", dir: "content/policies", schema: policySchema, postprocess })

export const ecosystem = defineCollections({
  type: "doc",
  dir: "content/ecosystem",
  schema: ecosystemSchema,
  postprocess
})

export const blog = defineCollections({ type: "doc", dir: "content/blog", schema: blogSchema, postprocess })

export default defineConfig({
  // Code is highlighted at build in the kit's theme, so pages ship highlighted HTML and no highlighter.
  mdxOptions: {
    remarkPlugins: [remarkMdxMermaid],
    rehypeCodeOptions: { themes: { light: nameraTheme, dark: nameraTheme }, defaultColor: "dark" }
  }
})
