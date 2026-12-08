import { createFileRoute } from "@tanstack/react-router"
import { captureAgentRead } from "../lib/analytics/server.ts"
import { AGENT_CACHE, gzipped } from "../lib/cache.ts"
import { llmsIndex } from "../lib/llms.ts"

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const response = new Response(llmsIndex(), { headers: { "Content-Type": "text/plain; charset=utf-8" } })
        response.headers.set("Cache-Control", AGENT_CACHE)
        await captureAgentRead(request, "llms")
        return gzipped(response, request)
      }
    }
  }
})
