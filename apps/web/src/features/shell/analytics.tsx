import { useRouterState } from "@tanstack/react-router"
import { useEffect } from "react"
import { startAnalytics } from "../../lib/analytics/client.ts"
import { startDomTracking, trackSectionsOfPage } from "../../lib/analytics/dom.ts"

/** Starts analytics once, and re-arms section tracking on every page; renders nothing. */
export function Analytics() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  useEffect(() => {
    startAnalytics()
    startDomTracking()
  }, [])
  useEffect(() => {
    // Sections mount with the page; wait a frame for them.
    const frame = requestAnimationFrame(() => trackSectionsOfPage(pathname))
    return () => cancelAnimationFrame(frame)
  }, [pathname])
  return null
}
