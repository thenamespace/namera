import { createFileRoute } from "@tanstack/react-router"
import { createFromSource } from "fumadocs-core/search/server"
import { PAGE_CACHE, ResponseCache } from "../../lib/cache.ts"
import { docsSource } from "../../lib/source.ts"

// Each page is tagged with its package (`sdk`, `contracts`) and its kind: the generated API reference under
// `/docs/reference/<package>` ("reference") or everything else ("guides"). Search matches every tag it is given, so
// the dialog always sends a kind, and the package when the search is scoped to one.
const server = createFromSource(docsSource, {
  language: "english",
  buildIndex: (page) => {
    const [root, section] = page.slugs
    const reference = root === "reference"
    const pkg = reference ? section : root
    const kind = reference && section !== undefined ? "reference" : "guides"
    return {
      id: page.url,
      title: page.data.title,
      url: page.url,
      structuredData: page.data.structuredData,
      ...(page.data.description === undefined ? {} : { description: page.data.description }),
      tag: pkg === undefined ? [kind] : [pkg, kind]
    }
  }
})

// Built once per server and kept gzipped (it is megabytes raw).
const index = new ResponseCache(1)

// The whole index as one static document, downloaded by the browser on first search and cached like a page.
export const Route = createFileRoute("/api/search")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const cached = index.get("index", request)
        if (cached !== undefined) return cached
        const response = await server.staticGET()
        response.headers.set("Cache-Control", PAGE_CACHE)
        return index.put("index", response, request)
      }
    }
  }
})
