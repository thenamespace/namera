import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { cn } from "@namera-ai/ui/lib/cn"
import { lazy, type RefObject, Suspense, useCallback, useEffect, useRef, useState } from "react"
import { LazyMount } from "../lazy-mount.tsx"
import { gradientText } from "../primitives.tsx"
import { ORBIT_CENTRE, plateCentre, Z } from "../visuals/iso-geometry.tsx"
import type { MachineStage } from "../visuals/iso-machine.tsx"

// The drawing loads as the section nears; the pinned frame holds its space meanwhile.
const IsoMachine = lazy(() => import("../visuals/iso-machine.tsx").then((module) => ({ default: module.IsoMachine })))

/* How it works, as one full-screen scene the page scrolls through. The camera frames one part at a time, centred and
   large: the agents, Namera's policies, the account, its infrastructure ring, its chains ring, and finally the whole
   machine. It moves by animating the drawing's viewBox, so text
   stays sharp at every zoom. */

/** A camera shot: the drawing-space point at the centre of the frame, and how wide the frame is. */
type Shot = readonly [x: number, y: number, width: number]

const centre = (z: number, width: number): Shot => [plateCentre(z)[0], plateCentre(z)[1], width]

/** One framed shot per stage, each centred on what is in focus. */
const SHOTS: ReadonlyArray<Shot> = [
  centre(Z.agent, 820),
  centre(Z.policy, 820),
  centre(Z.account, 1000),
  [ORBIT_CENTRE[0], ORBIT_CENTRE[1], 1200],
  [ORBIT_CENTRE[0], ORBIT_CENTRE[1] - 10, 1320],
  [ORBIT_CENTRE[0], ORBIT_CENTRE[1] - 70, 1460]
]
const STAGES = SHOTS.length

/** The frame's height over its width, matching the drawing's own frame. */
const ASPECT = 760 / 1440

const smooth = (k: number) => k * k * (3 - 2 * k)

/** Each stage holds its shot through most of its slice of the track, then eases into the next as the slice ends. */
function shotAt(progress: number): Shot {
  const position = Math.min(STAGES - 1, Math.max(0, progress * STAGES))
  const index = Math.floor(position)
  const from = SHOTS[index] ?? SHOTS[0]!
  const to = SHOTS[Math.min(STAGES - 1, index + 1)] ?? from
  const k = smooth(Math.min(1, Math.max(0, (position - index - 0.55) / 0.45)))
  return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k]
}

const stageAt = (progress: number) => Math.min(STAGES, Math.floor(progress * STAGES) + 1) as MachineStage

/**
 * Follows the pinned track: writes the camera into the viewBox of the svg given to the returned ref, every frame (no
 * re-render), and returns the stage, which changes only at its boundaries, and whether the track is on screen.
 */
function useScrollScene(track: RefObject<HTMLDivElement | null>) {
  const drawing = useRef<SVGSVGElement | null>(null)
  const refresh = useRef<(() => void) | undefined>(undefined)
  // The drawing loads lazily: frame it as soon as it mounts, not at the next scroll.
  const attach = useCallback((svg: SVGSVGElement | null) => {
    drawing.current = svg
    refresh.current?.()
  }, [])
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
    refresh.current = update
    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [track])
  return [attach, stage, onScreen] as const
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
  const stage = reduce ? 6 : scrolled
  return (
    <section id="how-it-works" aria-label="How it works">
      {/* Desktop: a pinned, full-screen scene the page scrolls through. */}
      <div ref={track} className="relative hidden h-[600vh] lg:block">
        <div className="sticky top-16 grid h-[calc(100dvh-4rem)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden pt-10">
          <Heading className="relative z-1 px-8" />
          <div className="grid min-h-0 place-items-center overflow-hidden px-6">
            <LazyMount margin="600px" className="grid size-full min-h-0 place-items-center">
              <Suspense fallback={null}>
                <IsoMachine ref={drawing} stage={stage} spin={onScreen && !reduce} className="h-full max-h-full" />
              </Suspense>
            </LazyMount>
          </div>
        </div>
      </div>
      {/* Small screens: the whole machine with its pointers. */}
      <div className="mx-auto grid max-w-3xl gap-10 px-5 py-24 sm:px-8 lg:hidden">
        <Heading />
        <LazyMount margin="600px" className="aspect-[1440/760] w-full">
          <Suspense fallback={null}>
            <IsoMachine spin={!reduce} />
          </Suspense>
        </LazyMount>
      </div>
    </section>
  )
}
