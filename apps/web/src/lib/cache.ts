/*
 * How the site caches what it renders on demand. Content only changes with a deploy, so shared caches (a CDN, Vercel's
 * edge) may keep pages for ten minutes and serve a stale copy while they refresh; browsers always revalidate, so a deploy
 * shows at once. Without a CDN in front, the server keeps its own copy of each rendered page (`pageCache`).
 */

/** HTML pages, sitemap, RSS and the search index. */
export const PAGE_CACHE = "public, max-age=0, s-maxage=600, stale-while-revalidate=86400"

/** OG images: a week at the edge, a day in browsers. Not immutable: a page's card changes when the page does. */
export const IMAGE_CACHE = "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800"

/**
 * llms.txt, llms-full.txt and the docs' `.md` twins: browsers may keep them five minutes, shared caches not at all,
 * so every agent fetch reaches the server and is counted (lib/analytics/server.ts).
 */
export const AGENT_CACHE = "public, max-age=300"

/** Query parameters that never change what a page renders: campaign tags and debug switches. */
const TRACKING_PARAMS = /^(utm_\w+|ref|via|gclid|fbclid|msclkid|__posthog_debug)$/

/** The cache key of a request: its path and any parameter that changes the page, such as a blog category. */
export function cacheKey(url: URL): string {
  const kept = [...url.searchParams].filter(([name]) => !TRACKING_PARAMS.test(name)).sort(([a], [b]) =>
    a.localeCompare(b)
  )
  return kept.length === 0 ? url.pathname : `${url.pathname}?${new URLSearchParams(kept).toString()}`
}

/** Short-lived pages: a 404 is cached a minute at the edge, so a page added later shows quickly. */
export const MISSING_CACHE = "public, max-age=0, s-maxage=60"

interface Entry {
  readonly body: ArrayBuffer
  /** Absent for images, which are compressed already. */
  readonly gzip: ArrayBuffer | undefined
  readonly headers: Array<[string, string]>
}

const gzip = (body: ArrayBuffer) =>
  new Response(new Blob([body]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer()

/** The response for `entry`, gzipped when the client accepts it. */
function respond(entry: Entry, request: Request, cache: "hit" | "miss"): Response {
  const accepts = entry.gzip !== undefined && /\bgzip\b/.test(request.headers.get("accept-encoding") ?? "")
  const headers = new Headers(entry.headers)
  headers.set("x-cache", cache)
  headers.append("vary", "Accept-Encoding")
  if (accepts) headers.set("content-encoding", "gzip")
  const body = accepts && entry.gzip !== undefined ? entry.gzip : entry.body
  headers.set("content-length", String(body.byteLength))
  return new Response(request.method === "HEAD" ? null : body.slice(0), { status: 200, headers })
}

/** `response`, gzipped on the fly when the client accepts it: for responses that are never cached (agent routes). */
export function gzipped(response: Response, request: Request): Response {
  const accepts = /\bgzip\b/.test(request.headers.get("accept-encoding") ?? "")
  if (!accepts || response.body === null || response.headers.has("content-encoding")) return response
  const headers = new Headers(response.headers)
  headers.set("content-encoding", "gzip")
  headers.append("vary", "Accept-Encoding")
  headers.delete("content-length")
  return new Response(response.body.pipeThrough(new CompressionStream("gzip")), { status: response.status, headers })
}

/**
 * A bounded, least-recently-used cache of finished responses, kept in the server process for its lifetime (one
 * deploy), each stored raw and gzipped once: a dynamic response isn't compressed by the server otherwise (Nitro
 * compresses only static files). Only successful responses are kept.
 */
export class ResponseCache {
  readonly #entries = new Map<string, Entry>()
  constructor(readonly limit: number) {}

  get(key: string, request: Request): Response | undefined {
    const entry = this.#entries.get(key)
    if (entry === undefined) return undefined
    // Refresh its place: the Map's order is the eviction order.
    this.#entries.delete(key)
    this.#entries.set(key, entry)
    return respond(entry, request, "hit")
  }

  async put(key: string, response: Response, request: Request): Promise<Response> {
    if (response.status !== 200 || response.headers.has("content-encoding")) return response
    const body = await response.arrayBuffer()
    const headers: Array<[string, string]> = [...response.headers].filter(([name]) =>
      name !== "set-cookie" && name !== "content-length"
    )
    const isImage = (response.headers.get("content-type") ?? "").startsWith("image/")
    const entry = { body, gzip: isImage ? undefined : await gzip(body), headers }
    this.#entries.set(key, entry)
    const oldest = this.#entries.keys().next().value
    if (this.#entries.size > this.limit && oldest !== undefined) this.#entries.delete(oldest)
    return respond(entry, request, "miss")
  }
}
