import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { cn } from "@namera-ai/ui/lib/cn"
import { type RefObject, useEffect, useRef, useState } from "react"
import { gradientText } from "../primitives.tsx"
import { IsoMachine } from "../visuals/iso-machine.tsx"

interface Step {
  readonly label: string
  readonly title: string
  readonly body: string
}

const steps: ReadonlyArray<Step> = [
  {
    label: "Agents",
    title: "Each agent gets its own key.",
    body: "It can sign operations for your account. It never holds your keys."
  },
  {
    label: "Namera",
    title: "Your rules check every operation.",
    body: "Spend limits, allowed calls, rate limits and expiry. Anything else is refused."
  },
  {
    label: "Your account",
    title: "Your account enforces them.",
    body: "The rules live on-chain in your smart account, whatever the agent's code does."
  }
]

/* The camera: as the track scrolls, the machine eases through these shots. A wide, tilted establishing shot, a push
   in on the agents, then on the policies, and a pull back to the whole machine. Scale, tilt (rotateX), turn
   (rotateZ) and a shift in % of the frame. */
interface Shot {
  readonly at: number
  readonly scale: number
  readonly tilt: number
  readonly turn: number
  readonly x: number
  readonly y: number
}

const SHOTS: ReadonlyArray<Shot> = [
  { at: 0, scale: 1.02, tilt: 24, turn: -8, x: 0, y: 4 },
  { at: 0.3, scale: 1.3, tilt: 12, turn: -3, x: 2, y: 20 },
  { at: 0.62, scale: 1.4, tilt: 5, turn: 0, x: 0, y: 2 },
  { at: 0.92, scale: 1, tilt: 0, turn: 2, x: 0, y: -3 }
]

const smooth = (k: number) => k * k * (3 - 2 * k)

function shotAt(progress: number): Shot {
  const next = SHOTS.findIndex((shot) => shot.at >= progress)
  if (next <= 0) return SHOTS[next === 0 ? 0 : SHOTS.length - 1] ?? SHOTS[0]!
  const from = SHOTS[next - 1]!
  const to = SHOTS[next]!
  const k = smooth((progress - from.at) / (to.at - from.at))
  const mix = (a: number, b: number) => a + (b - a) * k
  return {
    at: progress,
    scale: mix(from.scale, to.scale),
    tilt: mix(from.tilt, to.tilt),
    turn: mix(from.turn, to.turn),
    x: mix(from.x, to.x),
    y: mix(from.y, to.y)
  }
}

/**
 * Follows the pinned track: writes the camera straight onto the returned `camera` element every frame (no
 * re-render), and returns the step (1 to 3), which changes only at its boundaries.
 */
function useScrollCamera(track: RefObject<HTMLDivElement | null>) {
  const camera = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<1 | 2 | 3>(1)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const element = track.current
      if (element === null) return
      const rect = element.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - window.innerHeight)))
      const shot = shotAt(progress)
      if (camera.current) {
        camera.current.style.transform =
          `translate(${shot.x}%, ${shot.y}%) perspective(1600px) rotateX(${shot.tilt}deg) rotateZ(${shot.turn}deg) scale(${shot.scale})`
      }
      setStage(progress < 0.42 ? 1 : progress < 0.74 ? 2 : 3)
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
  return [camera, stage] as const
}

const heading = (
  <h2
    className={cn(
      "m-0 pb-[0.06em] text-[clamp(32px,3.2vw,46px)] leading-[1.06] font-medium tracking-[-0.045em]",
      gradientText
    )}
  >
    Your agent acts.
    <br />
    Your account decides.
  </h2>
)

function StepText({ step, index }: { readonly step: Step; readonly index: number }) {
  return (
    <div className="grid gap-3">
      <span className="font-mono text-[12px] tracking-[0.08em] text-fg-3 uppercase">
        {String(index + 1).padStart(2, "0")}
        <span className="ms-3 text-fg-2">{step.label}</span>
      </span>
      <h3 className="m-0 text-[26px] leading-tight font-medium tracking-[-0.03em] text-fg-1">{step.title}</h3>
      <p className="m-0 max-w-[38ch] text-[16px] leading-relaxed text-fg-3">{step.body}</p>
    </div>
  )
}

export function HowItWorks() {
  const track = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [camera, scrolled] = useScrollCamera(track)
  const stage = reduce ? 3 : scrolled
  const current = steps[stage - 1] ?? steps[0]
  return (
    <section id="how-it-works" aria-label="How it works">
      {/* Desktop: a pinned frame the page scrolls through while the camera moves around the machine. */}
      <div ref={track} className="relative hidden h-[320vh] lg:block">
        <div className="sticky top-16 grid h-[calc(100dvh-4rem)] grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] items-center gap-6 overflow-hidden px-8 xl:px-16">
          <div className="grid h-full place-items-center">
            <div
              ref={camera}
              className="w-full max-w-[1000px] origin-center will-change-transform motion-reduce:transform-none!"
            >
              <IsoMachine stage={stage} className="max-h-[82dvh]" />
            </div>
          </div>
          <div className="grid max-w-md gap-12">
            {heading}
            <div className="grid gap-8">
              <div className="grid grid-cols-3 gap-2" aria-hidden="true">
                {steps.map((step, index) => (
                  <span key={step.label} className="h-0.5 overflow-hidden rounded-full bg-line-2">
                    <span
                      className={cn(
                        "block h-full origin-left bg-fg-1 transition-transform duration-700 ease-(--ease-glide)",
                        index < stage ? "scale-x-100" : "scale-x-0"
                      )}
                    />
                  </span>
                ))}
              </div>
              {current && (
                <div key={stage} aria-live="polite" className="animate-[rise_.6s_var(--ease-glide)_both]">
                  <StepText step={current} index={stage - 1} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Small screens: the whole machine, then the steps in order. */}
      <div className="mx-auto grid max-w-2xl gap-10 px-5 py-24 sm:px-8 lg:hidden">
        {heading}
        <IsoMachine />
        {steps.map((step, index) => <StepText key={step.label} step={step} index={index} />)}
      </div>
    </section>
  )
}
