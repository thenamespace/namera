import { type RefObject, useEffect } from "react"
import { track, trackView } from "../../lib/analytics/client.ts"

const DEPTHS = [25, 50, 75, 100] as const

/**
 * A post's reading events: `blog_post_viewed` on open, `blog_read_depth_reached` as the reader scrolls through 25,
 * 50, 75 and 100% of the article, and `blog_post_read` on reaching the end after at least 40% of the post's reading
 * time, so skimming to the bottom doesn't count as reading.
 */
export function useReadTracking(
  article: RefObject<HTMLElement | null>,
  post: { readonly slug: string; readonly category: string; readonly minutes: number }
): void {
  const { category, minutes, slug } = post
  useEffect(() => {
    trackView("blog_post_viewed", { slug, category, reading_minutes: minutes })
    const opened = performance.now()
    const reached = new Set<number>()
    let read = false
    const measure = () => {
      const element = article.current
      if (element === null) return
      const box = element.getBoundingClientRect()
      const seen = Math.min(1, Math.max(0, (window.innerHeight - box.top) / box.height))
      for (const depth of DEPTHS) {
        if (seen * 100 < depth || reached.has(depth)) continue
        reached.add(depth)
        track("blog_read_depth_reached", { slug, percent: depth })
      }
      const seconds = (performance.now() - opened) / 1000
      if (!read && reached.has(100) && seconds >= minutes * 60 * 0.4) {
        read = true
        track("blog_post_read", { slug, seconds_on_page: Math.round(seconds) })
      }
    }
    window.addEventListener("scroll", measure, { passive: true })
    // Checked on a timer too, for a reader who reaches the end before the reading time has passed and stays there.
    const timer = setInterval(measure, 5000)
    return () => {
      window.removeEventListener("scroll", measure)
      clearInterval(timer)
    }
  }, [article, category, minutes, slug])
}
