import { createFileRoute } from "@tanstack/react-router"
import { PAGE_CACHE } from "../lib/cache.ts"
import { absoluteUrl } from "../lib/site.ts"

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl("/sitemap.xml")}\n`, {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": PAGE_CACHE }
        })
    }
  }
})
