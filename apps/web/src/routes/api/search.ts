import { createFileRoute } from "@tanstack/react-router"
import { createFromSource } from "fumadocs-core/search/server"
import { docsSource } from "../../lib/source.ts"

const server = createFromSource(docsSource, { language: "english" })

// Prerendered to a static index (see vite.config.ts); the browser downloads it on first search.
export const Route = createFileRoute("/api/search")({
  server: { handlers: { GET: () => server.staticGET() } }
})
