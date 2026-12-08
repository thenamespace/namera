import { createRootRoute, HeadContent, Scripts, useRouterState } from "@tanstack/react-router"
import { TanstackProvider } from "fumadocs-core/framework/tanstack"
import type { ReactNode } from "react"
import { Analytics } from "../features/shell/analytics.tsx"
import { Header } from "../features/shell/header.tsx"
import { seo } from "../lib/seo.ts"
import appCss from "../styles/app.css?url"

export const Route = createRootRoute({
  head: () => {
    const base = seo({ path: "/" })
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#000000" },
        { name: "color-scheme", content: "dark" },
        { name: "application-name", content: "Namera" },
        { name: "apple-mobile-web-app-title", content: "Namera" },
        ...base.meta
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        { rel: "manifest", href: "/site.webmanifest" },
        // For agents: the docs as one Markdown index (llmstxt.org).
        { rel: "alternate", type: "text/plain", title: "llms.txt", href: "/llms.txt" },
        { rel: "alternate", type: "application/rss+xml", title: "Namera blog", href: "/rss.xml" }
      ]
    }
  },
  shellComponent: RootDocument
})

/** The site header, except on docs pages, which have their own sidebar and top bar. */
function SiteHeader() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  return pathname === "/docs" || pathname.startsWith("/docs/") ? null : <Header />
}

function RootDocument({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-dvh bg-ink-0 text-fg-2">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-black"
        >
          Skip to content
        </a>
        <TanstackProvider>
          <SiteHeader />
          {children}
        </TanstackProvider>
        <Analytics />
        <Scripts />
      </body>
    </html>
  )
}
