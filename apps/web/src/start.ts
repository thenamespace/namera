import { redirect } from "@tanstack/react-router"
import { createCsrfMiddleware, createMiddleware, createStart } from "@tanstack/react-start"
import { isMarkdownPreferred } from "fumadocs-core/negotiation"

const csrf = createCsrfMiddleware({ filter: (context) => context.handlerType === "serverFn" })

// An agent asking for Markdown (`Accept: text/markdown`) gets a docs page's `.md` twin instead of its HTML.
const markdownForAgents = createMiddleware().server(({ next, request }) => {
  const url = new URL(request.url)
  if (url.pathname.startsWith("/docs/") && !/\.(md|txt)$/.test(url.pathname) && isMarkdownPreferred(request)) {
    url.pathname += ".md"
    throw redirect({ href: url.href, headers: { Vary: "Accept" } })
  }
  return next()
})

export const startInstance = createStart(() => ({ requestMiddleware: [csrf, markdownForAgents] }))
