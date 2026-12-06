import { publishedPosts } from "../../lib/blog.ts"
import { site } from "../../lib/site.ts"
import { docsSource, ecosystemSource, policySource } from "../../lib/source.ts"
import type { OgContent } from "./og-image.tsx"

const fixed: Record<string, Omit<OgContent, "path">> = {
  "/": { eyebrow: "namera.ai", title: "Permissions for agents.", description: site.description, serif: true },
  "/docs": {
    eyebrow: "Docs",
    title: "Documentation",
    description: "Guides, concepts and the API reference.",
    serif: true
  },
  "/policies": {
    eyebrow: "Policies",
    title: "What an agent may do.",
    description: "Every rule a Namera session can enforce.",
    serif: true
  },
  "/ecosystem": {
    eyebrow: "Ecosystem",
    title: "Built with Namera.",
    description: "Products whose agents act inside Namera permissions.",
    serif: true
  },
  "/blog": {
    eyebrow: "Blog",
    title: "Notes from the build.",
    description: "Agent permissions, smart accounts, and how Namera is made.",
    serif: true
  }
}

/** What the OG image of a page path shows, or `undefined` when there is no such page. */
export function ogContentFor(path: string): OgContent | undefined {
  const known = fixed[path]
  if (known !== undefined) return { ...known, path }
  const [section, ...rest] = path.split("/").filter(Boolean)
  if (section === "docs") {
    const page = docsSource.getPage(rest)
    return page && { eyebrow: "Docs", title: page.data.title, description: page.data.description, path }
  }
  if (section === "policies") {
    const page = policySource.getPage(rest)
    return page &&
      {
        eyebrow: `${page.data.kind} policy`,
        title: page.data.builder,
        description: page.data.summary,
        mono: true,
        path
      }
  }
  if (section === "ecosystem") {
    const page = ecosystemSource.getPage(rest)
    return page && { eyebrow: "Ecosystem", title: page.data.title, description: page.data.tagline, path }
  }
  if (section === "blog") {
    const page = publishedPosts().find((post) => post.url === path)
    return page && { eyebrow: "Blog", title: page.data.title, description: page.data.description, path }
  }
  return undefined
}
