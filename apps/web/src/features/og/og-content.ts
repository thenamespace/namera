import { publishedPosts } from "../../lib/blog.ts"
import { docsSource, ecosystemSource, policySource } from "../../lib/source.ts"
import type { OgContent } from "./og-image.tsx"
import { docsTile, type TileKind } from "./og-tiles.ts"

// The section pages draw on the hero's charcoal ground, with their art composed into it (`public/og-grounds`).
const fixed: Record<string, Omit<OgContent, "path">> = {
  "/": {
    section: "Agent permissions",
    title: "Give agents a budget, not your keys.",
    emphasis: "not",
    description: "Agents spend within limits you set, enforced on-chain.",
    tile: "key",
    ground: "index"
  },
  "/policies": {
    section: "Policies",
    title: "What an agent may do.",
    emphasis: "may",
    description: "Every rule a session enforces on chain: calls, spending, rate, gas and signatures.",
    tile: "policy",
    ground: "policies"
  },
  "/ecosystem": {
    section: "Ecosystem",
    title: "Built with Namera.",
    description: "Products whose agents act inside Namera permissions, and the policies they use.",
    tile: "agent",
    ground: "ecosystem"
  },
  "/blog": {
    section: "Blog",
    title: "Notes from the build.",
    description: "Engineering, product and security notes from the team building Namera.",
    tile: "mark",
    ground: "blog"
  }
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
      description: page.data.description,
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
