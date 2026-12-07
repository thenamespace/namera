import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { cn } from "@namera-ai/ui/lib/cn"
import { type RefObject, useEffect, useRef, useState } from "react"
import { gradientText } from "../primitives.tsx"
import { IsoMachine } from "../visuals/iso-machine.tsx"

/* How it works, as one full-screen scene the page scrolls through: the agents alone, then Namera's policies slide in
   under them, then the account arrives and its orbit opens and starts to turn. The camera starts close on the agents
   and pulls back as the machine grows; pointers name each layer as it lands. */

/** Camera keys over the track's progress: scale, and a vertical shift in % (positive moves the drawing down). */
const SHOTS: ReadonlyArray<readonly [at: number, scale: number, y: number]> = [
  [0, 1.18, 16],
  [0.3, 1.12, 13],
  [0.62, 1.02, 5],
  [0.9, 0.94, 0],
  [1, 0.92, 0]
]

const smooth = (k: number) => k * k * (3 - 2 * k)

function shotAt(progress: number): readonly [number, number] {
  const next = SHOTS.findIndex(([at]) => at >= progress)
  if (next <= 0) {
    const [, scale, y] = SHOTS[next === 0 ? 0 : SHOTS.length - 1] ?? SHOTS[0]!
    return [scale, y]
  }
  const [fromAt, fromScale, fromY] = SHOTS[next - 1]!
  const [toAt, toScale, toY] = SHOTS[next]!
  const k = smooth((progress - fromAt) / (toAt - fromAt))
  return [fromScale + (toScale - fromScale) * k, fromY + (toY - fromY) * k]
}

/**
 * Follows the pinned track: writes the camera onto the returned element every frame (no re-render), and returns
 * the stage (1 to 3), which changes only at its boundaries, and whether the track is on screen.
 */
function useScrollScene(track: RefObject<HTMLDivElement | null>) {
  const camera = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<1 | 2 | 3>(1)
  const [onScreen, setOnScreen] = useState(false)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const element = track.current
      if (element === null) return
      const rect = element.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - window.innerHeight)))
      const [scale, y] = shotAt(progress)
      if (camera.current) camera.current.style.transform = `translateY(${y}%) scale(${scale})`
      setStage(progress < 0.3 ? 1 : progress < 0.6 ? 2 : 3)
      setOnScreen(rect.bottom > 0 && rect.top < window.innerHeight)
    }
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [track])
  return [camera, stage, onScreen] as const
}

function Heading({ className }: { readonly className?: string }) {
  return (
    <h2
      className={cn(
        "m-0 pb-[0.06em] text-center text-[clamp(32px,3.4vw,48px)] leading-[1.06] font-medium tracking-[-0.045em]",
        gradientText,
        className
      )}
    >
      Your agent acts. Your account decides.
    </h2>
  )
}

export function HowItWorks() {
  const track = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [camera, scrolled, onScreen] = useScrollScene(track)
  const stage = reduce ? 3 : scrolled
  return (
    <section id="how-it-works" aria-label="How it works">
      {/* Desktop: a pinned, full-screen scene the page scrolls through. */}
      <div ref={track} className="relative hidden h-[300vh] lg:block">
        <div className="sticky top-16 grid h-[calc(100dvh-4rem)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden pt-10">
          <Heading className="relative z-1 px-8" />
          <div className="grid min-h-0 place-items-center px-8">
            <div
              ref={camera}
              className="w-full max-w-[1400px] origin-center will-change-transform motion-reduce:transform-none!"
            >
              <IsoMachine stage={stage} spin={onScreen && !reduce} className="h-[calc(100dvh-13rem)]" />
            </div>
          </div>
        </div>
      </div>
      {/* Small screens: the whole machine with its pointers. */}
      <div className="mx-auto grid max-w-2xl gap-10 px-5 py-24 sm:px-8 lg:hidden">
        <Heading />
        <IsoMachine spin={!reduce} />
      </div>
    </section>
  )
}
