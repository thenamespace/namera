import { createFileRoute } from "@tanstack/react-router"
import { docsLlms } from "../../lib/source.ts"

export const Route = createFileRoute("/docs/{$}.md")({
  server: {
    handlers: {
      GET: async ({ request }) =>
        // Prerendering requests paths with a trailing slash.
        (await docsLlms.serve(new URL(request.url).pathname.replace(/\/$/, ""))) ?? new Response(null, { status: 404 })
    }
  }
})
