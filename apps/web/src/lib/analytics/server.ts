import { PostHog } from "posthog-node"
import type { AgentContent, AgentFamily } from "./events.ts"
import { TAXONOMY_VERSION } from "./events.ts"

/*
 * Server-side events: agents reading the docs as Markdown (llms.txt, llms-full.txt, a page's `.md` twin) never run
 * the page's JavaScript, so the server records the read. Each event goes out before the response does (flushAt 1),
 * raced against a short timeout so a slow PostHog never slows the docs down.
 */

const key = process.env["POSTHOG_PROJECT_API_KEY"] ?? process.env["VITE_POSTHOG_KEY"] ?? ""
const host = process.env["POSTHOG_HOST"] ?? process.env["VITE_POSTHOG_HOST"] ?? "https://t.namespace.ninja"

let client: PostHog | undefined
const posthog = () => (client ??= new PostHog(key, { host, flushAt: 1, flushInterval: 0 }))

/** User-Agent fragments of the agents and tools that read docs, in the order they're checked. */
const AGENTS: ReadonlyArray<readonly [RegExp, AgentFamily]> = [
  [/claude|anthropic/i, "claude"],
  [/chatgpt|gptbot|oai-searchbot|openai/i, "openai"],
  [/perplexity/i, "perplexity"],
  [/google-extended|gemini|googleother/i, "google"],
  [/cursor/i, "cursor"],
  [/copilot|github-copilot/i, "copilot"],
  [/curl|wget|httpie|python-requests|node-fetch|undici|axios|go-http-client/i, "http_client"],
  [/bot|crawler|spider/i, "crawler"],
  [/mozilla/i, "browser"]
]

export const agentFamily = (userAgent: string): AgentFamily =>
  AGENTS.find(([pattern]) => pattern.test(userAgent))?.[1] ?? "other"

/** Records one Markdown read; never throws and never waits more than a second. */
export async function captureAgentRead(request: Request, content: AgentContent): Promise<void> {
  const url = new URL(request.url)
  // Local runs and checks request from localhost: not reads.
  if (key === "" || url.hostname === "localhost" || url.hostname === "127.0.0.1") return
  const agent = agentFamily(request.headers.get("user-agent") ?? "")
  const capture = posthog().captureImmediate({
    // One anonymous person per agent family, without a profile, so reads count without creating people.
    distinctId: `agent:${agent}`,
    event: "agent_content_fetched",
    properties: {
      path: url.pathname,
      content,
      agent,
      app: "web",
      app_env: url.hostname === "namera.ai" ? "production" : "preview",
      release: import.meta.env.VITE_RELEASE,
      taxonomy_version: TAXONOMY_VERSION,
      $current_url: url.href,
      $process_person_profile: false
    }
  })
  await Promise.race([capture.catch(() => undefined), new Promise((resolve) => setTimeout(resolve, 1000))])
}
