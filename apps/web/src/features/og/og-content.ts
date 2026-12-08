import { publishedPosts } from "../../lib/blog.ts"
import { docsSource, ecosystemSource, policySource } from "../../lib/source.ts"
import type { OgContent } from "./og-image.tsx"
import { docsTile, type TileKind } from "./og-tiles.ts"

// The section pages: a large headline and their tile, nothing else.
const fixed: Record<string, Omit<OgContent, "path">> = {
  "/": { section: "", title: "Give agents a budget, not your keys.", emphasis: "not", tile: "key", feature: true },
  "/policies": { section: "", title: "What an agent may do.", emphasis: "may", tile: "policy", feature: true },
  "/ecosystem": { section: "", title: "Built with Namera.", tile: "agent", feature: true },
  "/blog": { section: "", title: "Notes from the build.", tile: "mark", feature: true }
}

const PACKAGE_NAMES: Record<string, string> = { sdk: "SDK", contracts: "Contracts" }

/** A policy builder's tile, from its name (`Policy.rateLimit`). */
const policyTile = (builder: string): TileKind =>
  /spend|value|native/i.test(builder)
    ? "spend"
    : /rate/i.test(builder)
    ? "rate"
    : /gas/i.test(builder)
    ? "gas"
    : /sign/i.test(builder)
    ? "sign"
    : "policy"

/** What the OG image of a page path shows, or `undefined` when there is no such page. */
export function ogContentFor(path: string): OgContent | undefined {
  const known = fixed[path]
  if (known !== undefined) return { ...known, path }
  const [section, ...rest] = path.split("/").filter(Boolean)
  if (section === "docs") {
    const page = docsSource.getPage(rest)
    if (page === undefined) return undefined
    const reference = rest[0] === "reference"
    const pkg = PACKAGE_NAMES[(reference ? rest[1] : rest[0]) ?? ""]
    const area = reference ? "Reference" : "Docs"
    return {
      section: pkg === undefined ? area : `${area} / ${pkg}`,
      title: page.data.title,
      description: page.data.summary ?? page.data.description,
      tile: reference && rest[1] === "sdk" ? "sdk" : docsTile(rest.join("/")),
      path
    }
  }
  if (section === "policies") {
    const page = policySource.getPage(rest)
    return page && {
      section: `${page.data.kind} policy`,
      title: page.data.builder,
      tile: policyTile(page.data.builder),
      path
    }
  }
  if (section === "ecosystem") {
    const page = ecosystemSource.getPage(rest)
    return page && { section: "Ecosystem", title: page.data.title, tile: "agent", path }
  }
  if (section === "blog") {
    const page = publishedPosts().find((post) => post.url === path)
    return page && { section: `Blog / ${page.data.category}`, title: page.data.title, tile: "mark", path }
  }
  return undefined
}
