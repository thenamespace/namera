import { readdir, readFile } from "node:fs/promises"
import { join, relative } from "node:path"
import { ogImagePath } from "./site.ts"

// Runs in vite.config.ts, before the MDX collections exist, so it reads the content folders directly. Crawling finds
// every linked page; this adds what nothing links to: each page's OG image, the feeds, the search index and llms files.

const contentDir = new URL("../../content/", import.meta.url).pathname

async function mdxFiles(dir: string): Promise<Array<string>> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true }).catch(() => [])
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".mdx"))
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)).replace(/\.mdx$/, ""))
}

/** URL paths of every content page and the fixed pages, e.g. `/docs/concepts/policies`. */
export async function contentPaths(): Promise<Array<string>> {
  // `/docs` itself redirects to the SDK overview, so it is not a page.
  const paths = ["/", "/policies", "/ecosystem", "/blog"]
  for (
    const [folder, base] of [["docs", "/docs"], ["policies", "/policies"], ["ecosystem", "/ecosystem"], [
      "blog",
      "/blog"
    ]]
  ) {
    for (const file of await mdxFiles(join(contentDir, folder!))) {
      // Drafts never ship, so production builds don't prerender them.
      const source = await readFile(join(contentDir, folder!, `${file}.mdx`), "utf8")
      if (/^draft:\s*true\s*$/m.test(source.split(/^---$/m)[1] ?? "")) continue
      const slug = file.replace(/(^|\/)index$/, "")
      paths.push(slug === "" ? base! : `${base}/${slug}`)
    }
  }
  return [...new Set(paths)]
}

export async function prerenderPages(): Promise<Array<{ path: string }>> {
  const paths = await contentPaths()
  // llms.txt, llms-full.txt and the docs' `.md` twins are served, not prerendered, so the server can record which
  // agents read them (lib/analytics/server.ts).
  const extra = ["/api/search", "/sitemap.xml", "/robots.txt", "/rss.xml"]
  return [...paths, ...paths.map(ogImagePath), ...extra].map((path) => ({ path }))
}
