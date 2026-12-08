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
  /** An article's authors on X (`@handle`), for the card's creator. */
  readonly authorHandles?: ReadonlyArray<string>
  /** What the page is about, most specific first; the site's own keywords follow. */
  readonly keywords?: ReadonlyArray<string>
  /** An article's tags. */
  readonly tags?: ReadonlyArray<string>
  /** An article's section, e.g. a blog category. */
  readonly section?: string
  /** An image under public/ in place of the page's generated OG image. */
  readonly image?: string
  /** What the share image shows, for screen readers on social sites; defaults to the title. */
  readonly imageAlt?: string
  /** Keep the page out of search results (it is still crawlable). */
  readonly noindex?: boolean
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
    authorHandles = [],
    keywords = [],
    tags = [],
    section,
    image: imagePath,
    imageAlt,
    noindex = false,
    jsonLd
  }: PageSeo
) {
  const fullTitle = title === undefined
    ? `${site.name}: the permission layer for your wallet`
    : `${title} | ${site.name}`
  const url = absoluteUrl(path)
  const image = absoluteUrl(imagePath ?? ogImagePath(path))
  const allKeywords = [...new Set([...keywords, ...site.keywords])]
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { name: "keywords", content: allKeywords.join(", ") },
      { name: "author", content: authors.length > 0 ? authors.join(", ") : site.name },
      {
        name: "robots",
        content: noindex
          ? "noindex, follow"
          : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
      },
      { property: "og:locale", content: "en_US" },
      { property: "og:type", content: type },
      { property: "og:site_name", content: site.name },
      { property: "og:title", content: title ?? fullTitle },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:type",
        content: image.endsWith(".png") ? "image/png" : image.endsWith(".jpg") ? "image/jpeg" : "image/webp"
      },
      { property: "og:image:alt", content: imageAlt ?? title ?? fullTitle },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: site.xHandle },
      { name: "twitter:creator", content: authorHandles[0] ?? site.xHandle },
      { name: "twitter:title", content: title ?? fullTitle },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
      { name: "twitter:image:alt", content: imageAlt ?? title ?? fullTitle },
      ...(publishedTime === undefined ? [] : [{ property: "article:published_time", content: publishedTime }]),
      ...(modifiedTime === undefined ? [] : [{ property: "article:modified_time", content: modifiedTime }]),
      ...(section === undefined ? [] : [{ property: "article:section", content: section }]),
      // TanStack keeps one meta per name or property, so several authors or tags go in one tag, comma-separated.
      ...(authors.length === 0 ? [] : [{ property: "article:author", content: authors.join(", ") }]),
      ...(tags.length === 0 ? [] : [{ property: "article:tag", content: tags.join(", ") }])
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: jsonLd === undefined ? [] : [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }]
  }
}

/** Adds a docs page's Markdown twin as an alternate, so agents reading the HTML find the cleaner `.md`. */
export function withMarkdownTwin<H extends { readonly links: ReadonlyArray<Record<string, string>> }>(
  head: H,
  path: string
): H {
  return { ...head, links: [...head.links, { rel: "alternate", type: "text/markdown", href: `${path}.md` }] }
}
