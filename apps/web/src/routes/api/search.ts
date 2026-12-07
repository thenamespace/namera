import { createFileRoute } from "@tanstack/react-router"
import { createFromSource } from "fumadocs-core/search/server"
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

// Prerendered to a static index (see vite.config.ts); the browser downloads it on first search.
export const Route = createFileRoute("/api/search")({
  server: { handlers: { GET: () => server.staticGET() } }
})
