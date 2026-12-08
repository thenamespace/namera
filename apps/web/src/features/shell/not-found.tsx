import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { useEffect } from "react"
import { trackView } from "../../lib/analytics/client.ts"

export function NotFound() {
  useEffect(() => {
    const referrer = document.referrer === "" ? "" : new URL(document.referrer).host
    trackView("page_not_found", { path: window.location.pathname, referrer_host: referrer })
  }, [])
  return (
    <main id="main" className="mx-auto grid min-h-[70dvh] max-w-xl content-center justify-items-start gap-5 px-5">
      <span className="font-mono text-label text-fg-4 uppercase">404</span>
      <h1 className="font-display text-5xl text-fg-1">Not found.</h1>
      <p className="text-fg-2">
        This page doesn't exist, or it moved. The docs search (⌘K) can find what you're after.
      </p>
      <Button variant="secondary" render={<Link to="/" />}>Back home</Button>
    </main>
  )
}
