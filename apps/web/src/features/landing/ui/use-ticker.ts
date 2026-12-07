import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { type RefObject, useEffect, useState } from "react"

/** Counts up every `ms` while the element is on screen; `settled` is returned instead under reduced motion. */
export function useTicker(target: RefObject<HTMLElement | null>, ms: number, settled: number) {
  const reduce = useReducedMotion()
  const [tick, setTick] = useState(settled)
  useEffect(() => {
    const element = target.current
    if (reduce || element === null) return
    let timer: ReturnType<typeof setInterval> | undefined
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry?.isIntersecting === true) timer = setInterval(() => setTick((n) => n + 1), ms)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      clearInterval(timer)
    }
  }, [target, ms, reduce])
  return reduce ? settled : tick
}
