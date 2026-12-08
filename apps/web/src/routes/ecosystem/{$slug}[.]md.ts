import { createFileRoute } from "@tanstack/react-router"
import { captureAgentRead } from "../../lib/analytics/server.ts"
import { AGENT_CACHE, gzipped } from "../../lib/cache.ts"
import { contentMarkdownAt } from "../../lib/llms.ts"

// The Markdown twin of a case study, for agents (lib/llms.ts).
export const Route = createFileRoute("/ecosystem/{$slug}.md")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const markdown = await contentMarkdownAt(new URL(request.url).pathname)
        if (markdown === undefined) return new Response(null, { status: 404 })
        const response = new Response(markdown, {
          headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": AGENT_CACHE }
        })
        await captureAgentRead(request, "markdown")
        return gzipped(response, request)
      }
    }
  }
})
