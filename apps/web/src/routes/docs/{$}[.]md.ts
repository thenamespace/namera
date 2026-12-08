import { createFileRoute } from "@tanstack/react-router"
import { captureAgentRead } from "../../lib/analytics/server.ts"
import { AGENT_CACHE, gzipped } from "../../lib/cache.ts"
import { docsLlms } from "../../lib/source.ts"

export const Route = createFileRoute("/docs/{$}.md")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const response = await docsLlms.serve(new URL(request.url).pathname.replace(/\/$/, ""))
        if (response === undefined) return new Response(null, { status: 404 })
        response.headers.set("Cache-Control", AGENT_CACHE)
        await captureAgentRead(request, "markdown")
        return gzipped(response, request)
      }
    }
  }
})
