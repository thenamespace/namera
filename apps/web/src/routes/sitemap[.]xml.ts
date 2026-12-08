import { createFileRoute } from "@tanstack/react-router"
import { SitemapStream, streamToPromise } from "sitemap"
import { publishedPosts } from "../lib/blog.ts"
import { PAGE_CACHE } from "../lib/cache.ts"
import { site } from "../lib/site.ts"
import { docsSource, ecosystemSource, policySource } from "../lib/source.ts"

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = [
          "/",
          "/policies",
          "/ecosystem",
          "/blog",
          ...[docsSource, policySource, ecosystemSource].flatMap((source) => source.getPages().map((page) => page.url)),
          ...publishedPosts().map((page) => page.url)
        ]
        const stream = new SitemapStream({ hostname: site.url })
        for (const url of new Set(urls)) stream.write({ url })
        stream.end()
        const xml = await streamToPromise(stream)
        return new Response(xml.toString(), {
          headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": PAGE_CACHE }
        })
      }
    }
  }
})
