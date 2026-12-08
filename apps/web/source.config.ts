import { nameraTheme } from "@namera-ai/ui/code/theme"
import { remarkMdxMermaid } from "fumadocs-core/mdx-plugins"
import { defineConfig } from "fumadocs-mdx/config"

// Global MDX options for every collection; the collections themselves are macros in src/lib/collections.ts (the
// server's, with frontmatter schemas) and src/lib/content-collections.ts (the browser's, compiled bodies only).
export default defineConfig({
  // Code is highlighted at build in the kit's theme, so pages ship highlighted HTML and no highlighter.
  mdxOptions: {
    remarkPlugins: [remarkMdxMermaid],
    rehypeCodeOptions: { themes: { light: nameraTheme, dark: nameraTheme }, defaultColor: "dark" }
  }
})
