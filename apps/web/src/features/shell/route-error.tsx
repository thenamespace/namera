import { Button } from "@namera-ai/ui/components/ui/button"
import type { ErrorComponentProps } from "@tanstack/react-router"
import { Link } from "@tanstack/react-router"
import { useEffect } from "react"
import { captureError, track } from "../../lib/analytics/client.ts"

/** A page that failed to render: reported to PostHog, with a way back. */
export function RouteError({ error }: ErrorComponentProps) {
  useEffect(() => {
    captureError(error, { error_surface: "route" })
    track("route_error", {
      path: window.location.pathname,
      message: (error instanceof Error ? error.message : String(error)).slice(0, 200)
    })
  }, [error])
  return (
    <main id="main" className="mx-auto grid min-h-[70dvh] max-w-xl content-center justify-items-start gap-5 px-5">
      <span className="font-mono text-label text-fg-4 uppercase">Error</span>
      <h1 className="font-display text-5xl text-fg-1">Something broke.</h1>
      <p className="text-fg-2">This page failed to load. Try again, or head back home.</p>
      <Button variant="secondary" render={<Link to="/" />}>Back home</Button>
    </main>
  )
}
