import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { cn } from "@namera-ai/ui/lib/cn"
import { type RefObject, useEffect, useRef, useState } from "react"
import { gradientText } from "../primitives.tsx"
import { IsoMachine, type MachineStage } from "../visuals/iso-machine.tsx"

/* How it works, as one full-screen scene the page scrolls through. The camera frames one layer at a time, large: the
   agents, then Namera's policies (the agents fade back), then the account with its rings of infrastructure and
   chains, and finally pulls back to show the whole machine. It moves by animating the drawing's viewBox, so text
   stays sharp at every zoom. */

/** A camera shot: the drawing-space point at the centre of the frame, and how wide the frame is. */
type Shot = readonly [x: number, y: number, width: number]

const AGENTS: Shot = [0, -140, 760]
const POLICIES: Shot = [75, -10, 820]
const ACCOUNT: Shot = [115, 70, 1480]
const WHOLE: Shot = [115, 40, 1480]
/** The frame's height over its width, matching the drawing's own frame. */
const ASPECT = 720 / 1450

/** Camera keys over the track's progress; between keys it eases. */
const KEYS: ReadonlyArray<readonly [at: number, shot: Shot]> = [
  [0, AGENTS],
  [0.16, AGENTS],
  [0.3, POLICIES],
  [0.44, POLICIES],
  [0.58, ACCOUNT],
  [0.7, ACCOUNT],
  [0.86, WHOLE],
  [1, WHOLE]
]

const smooth = (k: number) => k * k * (3 - 2 * k)

function shotAt(progress: number): Shot {
  const next = KEYS.findIndex(([at]) => at >= progress)
  if (next <= 0) return (KEYS[next === 0 ? 0 : KEYS.length - 1] ?? KEYS[0]!)[1]
  const [fromAt, from] = KEYS[next - 1]!
  const [toAt, to] = KEYS[next]!
  const k = smooth((progress - fromAt) / (toAt - fromAt))
  return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k]
}

const stageAt = (progress: number): MachineStage => progress < 0.23 ? 1 : progress < 0.51 ? 2 : progress < 0.78 ? 3 : 4

/**
 * Follows the pinned track: writes the camera onto the returned svg's viewBox every frame (no re-render), and
 * returns the stage, which changes only at its boundaries, and whether the track is on screen.
 */
function useScrollScene(track: RefObject<HTMLDivElement | null>) {
  const drawing = useRef<SVGSVGElement>(null)
  const [stage, setStage] = useState<MachineStage>(1)
  const [onScreen, setOnScreen] = useState(false)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const element = track.current
      if (element === null) return
      const rect = element.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - window.innerHeight)))
      const [x, y, width] = shotAt(progress)
      const height = width * ASPECT
      drawing.current?.setAttribute("viewBox", `${x - width / 2} ${y - height / 2} ${width} ${height}`)
      setStage(stageAt(progress))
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
  return [drawing, stage, onScreen] as const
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
  const [drawing, scrolled, onScreen] = useScrollScene(track)
  const stage = reduce ? 4 : scrolled
  return (
    <section id="how-it-works" aria-label="How it works">
      {/* Desktop: a pinned, full-screen scene the page scrolls through. */}
      <div ref={track} className="relative hidden h-[420vh] lg:block">
        <div className="sticky top-16 grid h-[calc(100dvh-4rem)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden pt-10">
          <Heading className="relative z-1 px-8" />
          <div className="grid min-h-0 place-items-center overflow-hidden px-6">
            <IsoMachine ref={drawing} stage={stage} spin={onScreen && !reduce} className="h-full max-h-full" />
          </div>
        </div>
      </div>
      {/* Small screens: the whole machine with its pointers. */}
      <div className="mx-auto grid max-w-3xl gap-10 px-5 py-24 sm:px-8 lg:hidden">
        <Heading />
        <IsoMachine spin={!reduce} />
      </div>
    </section>
  )
}
