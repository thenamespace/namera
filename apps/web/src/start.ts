import { redirect } from "@tanstack/react-router"
import { createCsrfMiddleware, createMiddleware, createStart } from "@tanstack/react-start"
import { isMarkdownPreferred } from "fumadocs-core/negotiation"
import { cacheKey, MISSING_CACHE, PAGE_CACHE, ResponseCache } from "./lib/cache.ts"

const csrf = createCsrfMiddleware({ filter: (context) => context.handlerType === "serverFn" })

// An agent asking for Markdown (`Accept: text/markdown`) gets a page's `.md` twin instead of its HTML: docs pages,
// policies, case studies and posts.
const markdownForAgents = createMiddleware().server(({ next, request }) => {
  const url = new URL(request.url)
  const hasTwin = /^\/docs\/|^\/(policies|ecosystem|blog)\/[^/]+$/.test(url.pathname)
  if (hasTwin && !/\.(md|txt)$/.test(url.pathname) && isMarkdownPreferred(request)) {
    url.pathname += ".md"
    throw redirect({ href: url.href, headers: { Vary: "Accept" } })
  }
  return next()
})

// Rendered pages, kept for the life of the server (one deploy). A few hundred pages of HTML is a few tens of MB at most.
const pages = new ResponseCache(400)

/**
 * Serves a rendered HTML page from memory after its first render, and sets its caching headers. Only GET requests for
 * pages in production builds; server functions, OG images, feeds and agent routes set their own.
 */
const pageCache = createMiddleware().server(async ({ next, request }) => {
  const url = new URL(request.url)
  const isPage = (request.method === "GET" || request.method === "HEAD") && !/\.\w+$/.test(url.pathname) &&
    !url.pathname.startsWith("/_")
  if (!import.meta.env.PROD || !isPage) return next()
  const key = cacheKey(url)
  const hit = pages.get(key, request)
  if (hit !== undefined) return hit
  const { response } = await next()
  if (!(response.headers.get("content-type") ?? "").includes("text/html")) return response
  response.headers.set("cache-control", response.status === 200 ? PAGE_CACHE : MISSING_CACHE)
  return pages.put(key, response, request)
})

export const startInstance = createStart(() => ({ requestMiddleware: [csrf, markdownForAgents, pageCache] }))
