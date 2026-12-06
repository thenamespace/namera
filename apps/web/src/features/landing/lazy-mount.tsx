import { type ReactNode, useEffect, useRef, useState } from "react"

/**
 * Renders `children` once the box comes within `margin` of the viewport and the browser is idle, so heavy visuals
 * (WebGL, shaders) never compete with the first paint. Until then the box holds its size with `fallback`.
 */
export function LazyMount(
  { children, fallback = null, margin = "200px", className }: {
    readonly children: ReactNode
    readonly fallback?: ReactNode
    readonly margin?: string
    readonly className?: string
  }
) {
  const box = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const element = box.current
    if (element === null) return
    let idle: number | undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting !== true) return
      observer.disconnect()
      const mount = () => setReady(true)
      // Safari has no requestIdleCallback; a short timeout stands in.
      idle = typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(mount, { timeout: 1200 })
        : setTimeout(mount, 200) as unknown as number
    }, { rootMargin: margin })
    observer.observe(element)
    return () => {
      observer.disconnect()
      if (idle === undefined) return
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle)
      else clearTimeout(idle)
    }
  }, [margin])
  return (
    <div ref={box} className={className}>
      {ready ? children : fallback}
    </div>
  )
}
