import { absoluteUrl, site } from "./site.ts"

/*
 * schema.org nodes the pages share, by `@id`, so one page's graph can point at another's (a post's publisher is the
 * Organization below). Each route adds its own nodes; the home page carries the Organization, WebSite and the SDK.
 */

export const organizationId = absoluteUrl("/#organization")
export const websiteId = absoluteUrl("/#website")

export const organization = () => ({
  "@type": "Organization",
  "@id": organizationId,
  name: site.name,
  url: site.url,
  description: site.description,
  logo: { "@type": "ImageObject", url: absoluteUrl("/icon-512.png"), width: 512, height: 512 },
  sameAs: [site.github, site.x, site.telegram]
})

export const website = () => ({
  "@type": "WebSite",
  "@id": websiteId,
  name: site.name,
  url: site.url,
  description: site.description,
  inLanguage: "en",
  publisher: { "@id": organizationId }
})

/** The SDK as software: what the site is about, for search engines and agents. */
export const sdk = () => ({
  "@type": "SoftwareSourceCode",
  "@id": absoluteUrl("/#sdk"),
  name: "@namera-ai/sdk",
  description:
    "Session keys, on-chain policies and grants that let AI agents act on Kernel smart accounts within limits you set.",
  codeRepository: site.github,
  programmingLanguage: "TypeScript",
  runtimePlatform: ["Node.js", "Bun", "Deno", "Browsers", "Cloudflare Workers"],
  license: "https://www.apache.org/licenses/LICENSE-2.0",
  url: absoluteUrl("/docs/sdk"),
  author: { "@id": organizationId }
})

/** A trail of `[name, path]` pairs from the home page to the current page. */
export const breadcrumbs = (trail: ReadonlyArray<readonly [name: string, path: string]>) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"] as const, ...trail].map(([name, path], index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: absoluteUrl(path)
  }))
})

/** A page's graph: its own nodes plus the site and organization they refer to. */
export const graph = (...nodes: ReadonlyArray<Record<string, unknown>>) => ({
  "@context": "https://schema.org",
  "@graph": [...nodes, website(), organization()]
})
