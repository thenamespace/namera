import { absoluteUrl, ogImagePath, site } from "./site.ts"

export interface PageSeo {
  /** The page's own title; the site name is appended, except on the home page. */
  readonly title?: string
  readonly description?: string | undefined
  /** Path of the page, e.g. `/docs/quickstart`: sets the canonical URL and the OG image. */
  readonly path: string
  readonly type?: "website" | "article"
  /** ISO date, for articles. */
  readonly publishedTime?: string
}

/** Title, description, canonical link, Open Graph and X card tags for a route's `head()`. */
export function seo({ title, description = site.description, path, type = "website", publishedTime }: PageSeo) {
  const fullTitle = title === undefined
    ? `${site.name}: the permission layer for your wallet`
    : `${title} | ${site.name}`
  const url = absoluteUrl(path)
  const image = absoluteUrl(ogImagePath(path))
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:type", content: type },
      { property: "og:site_name", content: site.name },
      { property: "og:title", content: title ?? fullTitle },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: image },
      ...(publishedTime === undefined ? [] : [{ property: "article:published_time", content: publishedTime }])
    ],
    links: [{ rel: "canonical", href: url }]
  }
}
