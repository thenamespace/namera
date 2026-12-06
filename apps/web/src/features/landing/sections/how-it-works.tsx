import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { cn } from "@namera-ai/ui/lib/cn"
import { useEffect, useRef, useState } from "react"
import { gradientText } from "../primitives.tsx"
import { IsoMachine } from "../visuals/iso-machine.tsx"

interface Step {
  readonly eyebrow: string
  readonly title: string
  readonly body: string
  readonly rows: ReadonlyArray<readonly [name: string, detail: string]>
}

const steps: ReadonlyArray<Step> = [
  {
    eyebrow: "Your agents",
    title: "Any agent that can sign.",
    body: "Each agent gets its own session key. It never holds yours.",
    rows: [["Session key", "ECDSA or passkey"], ["Runs anywhere", "Node, Bun, Deno, Workers, browsers"]]
  },
  {
    eyebrow: "Namera",
    title: "The boundary.",
    body: "Every operation is checked against your rules before it executes. Deny by default.",
    rows: [
      ["Spend limits", "Policy.spend()"],
      ["Allowed calls", "Policy.function()"],
      ["Rate limits", "Policy.rateLimit()"],
      ["Signing rules", "Policy.signTypedData()"]
    ]
  },
  {
    eyebrow: "Your account",
    title: "Your smart account, underneath.",
    body: "The rules live in your account's modules, so they hold whatever the agent's code does.",
    rows: [
      ["Kernel 3.3", "ERC-7579 modules"],
      ["Owners", "passkeys or keys"],
      ["Infrastructure", "any ERC-4337 bundler and paymaster"]
    ]
  }
]

/** Which step the pinned section is on: 0 before it starts, then 1 to 3 as the track scrolls past. */
function useStage(track: React.RefObject<HTMLDivElement | null>) {
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0)
  useEffect(() => {
    const update = () => {
      const element = track.current
      if (element === null) return
      const rect = element.getBoundingClientRect()
      const progress = -rect.top / Math.max(1, rect.height - window.innerHeight)
      setStage(progress < 0.02 ? 0 : progress < 0.34 ? 1 : progress < 0.67 ? 2 : 3)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [track])
  return stage
}

function StepPanel({ step, active }: { readonly step: Step; readonly active: boolean }) {
  return (
    <div className={cn("grid gap-4 transition-opacity duration-500", active ? "opacity-100" : "opacity-30")}>
      <span
        className={cn("font-mono text-[12px] tracking-[0.08em] uppercase", active ? "text-[#a99dff]" : "text-fg-4")}
      >
        {step.eyebrow}
      </span>
      <h3 className="m-0 text-[22px] font-medium tracking-[-0.03em] text-fg-1">{step.title}</h3>
      <p className="m-0 text-[15px] leading-relaxed text-fg-3">{step.body}</p>
      <dl className="m-0 grid">
        {step.rows.map(([name, detail]) => (
          <div
            key={name}
            className="grid grid-cols-[120px_minmax(0,1fr)] gap-4 border-t border-line-1 py-2.5 text-[13.5px]"
          >
            <dt className="text-fg-1">{name}</dt>
            <dd className="m-0 font-mono text-[12.5px] text-fg-3">{detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function HowItWorks() {
  const track = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const scrolled = useStage(track)
  const stage = reduce ? 3 : scrolled
  const active = stage === 0 ? -1 : stage - 1
  return (
    <section id="how-it-works" aria-label="How it works">
      {/* Desktop: a pinned stage the page scrolls through; the machine builds as each step comes up. */}
      <div ref={track} className="relative hidden h-[300vh] lg:block">
        <div className="sticky top-16 mx-auto grid h-[calc(100dvh-4rem)] max-w-7xl grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] items-center gap-10 px-8">
          <div className="grid gap-6">
            <h2
              className={cn(
                "m-0 max-w-[16ch] pb-[0.06em] text-[clamp(34px,3.6vw,52px)] leading-[1.06] font-medium tracking-[-0.045em]",
                gradientText
              )}
            >
              Your agent acts. Your account decides.
            </h2>
            <IsoMachine stage={stage} className="max-h-[74dvh]" />
          </div>
          <div className="grid gap-10">
            {steps.map((step, index) => (
              <StepPanel
                key={step.eyebrow}
                step={step}
                active={active === index || reduce}
              />
            ))}
          </div>
        </div>
      </div>
      {/* Small screens: the finished machine, then the steps in order. */}
      <div className="mx-auto grid max-w-2xl gap-10 px-5 py-24 sm:px-8 lg:hidden">
        <h2 className={cn("m-0 pb-[0.06em] text-[34px] leading-[1.08] font-medium tracking-[-0.045em]", gradientText)}>
          Your agent acts. Your account decides.
        </h2>
        <IsoMachine />
        {steps.map((step) => <StepPanel key={step.eyebrow} step={step} active />)}
      </div>
    </section>
  )
}
