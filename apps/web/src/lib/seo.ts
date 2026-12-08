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
  /** ISO date of the last change, for articles. */
  readonly modifiedTime?: string | undefined
  /** Names of an article's authors. */
  readonly authors?: ReadonlyArray<string>
  /** An article's section, e.g. a blog category. */
  readonly section?: string
  /** An image under public/ in place of the page's generated OG image. */
  readonly image?: string
  /** Structured data (schema.org), emitted as JSON-LD. */
  readonly jsonLd?: Record<string, unknown>
}

/** Title, description, canonical link, Open Graph and X card tags for a route's `head()`. */
export function seo(
  {
    title,
    description = site.description,
    path,
    type = "website",
    publishedTime,
    modifiedTime,
    authors = [],
    section,
    image: imagePath,
    jsonLd
  }: PageSeo
) {
  const fullTitle = title === undefined
    ? `${site.name}: the permission layer for your wallet`
    : `${title} | ${site.name}`
  const url = absoluteUrl(path)
  const image = absoluteUrl(imagePath ?? ogImagePath(path))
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
      ...(publishedTime === undefined ? [] : [{ property: "article:published_time", content: publishedTime }]),
      ...(modifiedTime === undefined ? [] : [{ property: "article:modified_time", content: modifiedTime }]),
      ...(section === undefined ? [] : [{ property: "article:section", content: section }]),
      ...authors.map((name) => ({ property: "article:author", content: name }))
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: jsonLd === undefined ? [] : [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }]
  }
}
