import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { CLOSE_SHOTS, type Shot, SHOTS, shotViewBox } from "@namera-ai/ui/illustrations/machine/geometry"
import { type MachineStage, STAGE_NOTES } from "@namera-ai/ui/illustrations/machine/machine"
import { lazy, type RefObject, Suspense, useCallback, useEffect, useRef, useState } from "react"
import { LazyMount } from "../lazy-mount.tsx"

// The drawing loads as the section nears; the pinned frame holds its space meanwhile.
const IsoMachine = lazy(() =>
  import("@namera-ai/ui/illustrations/machine/machine").then((module) => ({ default: module.IsoMachine }))
)

/* How it works, as one full-screen scene the page scrolls through. The camera frames one part at a time, centred and
   large: the agents, Namera's policies, the account, its infrastructure ring, its chains ring, and finally the whole
   machine (one shot per stage, from the drawing's own SHOTS). */

const STAGES = SHOTS.length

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
      drawing.current?.setAttribute("viewBox", shotViewBox(shotAt(progress)))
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

export function HowItWorks() {
  const track = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [drawing, scrolled, onScreen] = useScrollScene(track)
  const stage = reduce ? 6 : scrolled
  return (
    <section id="how-it-works" data-section="how-it-works" aria-label="How it works">
      {/* Desktop: a pinned, full-screen scene the page scrolls through. */}
      <div ref={track} className="relative hidden h-[600vh] lg:block">
        <div className="sticky top-16 grid h-[calc(100dvh-4rem)] overflow-hidden py-6">
          <div className="grid min-h-0 place-items-center overflow-hidden px-6">
            <LazyMount margin="600px" className="grid size-full min-h-0 place-items-center">
              <Suspense fallback={null}>
                <IsoMachine ref={drawing} stage={stage} spin={onScreen && !reduce} className="h-full max-h-full" />
              </Suspense>
            </LazyMount>
          </div>
        </div>
      </div>
      {
        /* Small screens: one part at a time, framed close, its pointers written under it (in the drawing they would be
          too small to read). */
      }
      <ol className="mx-auto m-0 grid max-w-2xl list-none gap-16 px-5 py-24 sm:px-8 lg:hidden">
        {CLOSE_SHOTS.map(([shot, aspect], index) => {
          const part = (index + 1) as Exclude<MachineStage, 6>
          return (
            <li key={part} className="grid gap-6">
              <div className="w-full" style={{ aspectRatio: `1 / ${aspect}` }}>
                <LazyMount margin="400px" className="size-full">
                  <Suspense fallback={null}>
                    <IsoMachine
                      stage={part}
                      callouts={false}
                      viewBox={shotViewBox(shot, aspect)}
                      spin={part === 5 && !reduce}
                    />
                  </Suspense>
                </LazyMount>
              </div>
              <dl className="m-0 grid gap-4 sm:grid-cols-2">
                {STAGE_NOTES[part].map(([title, body]) => (
                  <div key={title} className="grid gap-1">
                    <dt className="text-[16px] font-medium text-fg-1">{title}</dt>
                    <dd className="m-0 text-[15px] leading-relaxed text-fg-3">{body}</dd>
                  </div>
                ))}
              </dl>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
