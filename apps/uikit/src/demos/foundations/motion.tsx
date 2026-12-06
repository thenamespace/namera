import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { GrantGlyph } from "@namera-ai/ui/icons/namera"
import { AgentIcon, CheckIcon, RefreshIcon } from "@namera-ai/ui/icons/set"
import { duration, ease } from "@namera-ai/ui/lib/motion"
import { NumberTicker } from "@namera-ai/ui/motion/number-ticker"
import { Reveal, RevealGroup, RevealItem } from "@namera-ai/ui/motion/reveal"
import { Sweep, type SweepHandle } from "@namera-ai/ui/motion/sweep"
import { TextMorph } from "@namera-ai/ui/motion/text-morph"
import { useEffect, useRef, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Enter on glide, leave fast, morph what changes. Everything respects reduced motion."
}

const label = "text-label uppercase text-fg-3"

const GRANTS = [
  ["trading-agent", "500 USDC / day · Base", "6d 23h"],
  ["research-agent", "50 USDC / day · Base Sepolia", "23h"],
  ["payroll-bot", "2,000 USDC / month · Arbitrum Sepolia", "29d"],
  ["mcp-client", "Read only · OP Sepolia", "2h"]
] as const

function Curve(
  { name, points }: { readonly name: string; readonly points: readonly [number, number, number, number] }
) {
  const [x1, y1, x2, y2] = points
  return (
    <div className="grid gap-3 rounded-2xl bg-ink-1 p-4 shadow-hairline">
      <svg viewBox="-4 -24 108 128" className="h-28 w-full overflow-visible" aria-hidden="true">
        <path d="M0 100H100M0 0H100" stroke="var(--line-1)" />
        <path
          d={`M0 100C${x1 * 100} ${100 - y1 * 100} ${x2 * 100} ${100 - y2 * 100} 100 0`}
          fill="none"
          stroke="var(--fg-1)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-fg-1">ease-{name}</span>
        <span className="font-mono text-[10.5px] text-fg-3">{points.join(", ")}</span>
      </div>
    </div>
  )
}

const STATUS = [
  "Waiting for agent",
  "Checking 5 policies",
  "Allowed",
  "Checking 5 policies",
  "Blocked · over daily limit"
] as const
const SPEND = [340, 340, 460, 460, 460] as const

function LiveStatus() {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % STATUS.length), 1800)
    return () => clearInterval(id)
  }, [])
  const status = STATUS[step]!
  const tone = status === "Allowed" ? "text-allow" : status.startsWith("Blocked") ? "text-deny" : "text-fg-2"
  return (
    <div className="surface-card grid gap-5 rounded-2xl p-5">
      <div className="flex items-center gap-3">
        <span className="glass relative grid size-8 place-items-center rounded-[10px] text-fg-1">
          <Icon icon={AgentIcon} />
        </span>
        <span className="grid gap-0.5">
          <span className="text-sm text-fg-1">trading-agent</span>
          <span className="text-[12px] text-fg-3">transfer 120 USDC → 0x7a3f…c91e</span>
        </span>
      </div>
      <div
        className={`flex h-5 items-center gap-2.5 text-[13.5px] font-medium ${tone} transition-colors duration-(--duration-base)`}
      >
        <span className="size-[7px] rounded-full bg-current" />
        <TextMorph>{status}</TextMorph>
      </div>
      <div className="grid gap-2.5 border-t-[0.75px] border-line-1 pt-3.5">
        <div className="flex items-center justify-between text-[13px]">
          <span className={label}>Daily spend</span>
          <span className="text-fg-1">
            <NumberTicker value={SPEND[step]!} decimals={2} /> <span className="text-fg-3">/ 500 USDC</span>
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/6">
          <div
            className="h-full rounded-full bg-linear-to-r from-[#8a8a90] to-fg-1 transition-[width] duration-(--duration-slow) ease-glide"
            style={{ width: `${(SPEND[step]! / 500) * 100}%` }}
          />
        </div>
      </div>
    </div>
  )
}

function Milestone() {
  const sweep = useRef<SweepHandle>(null)
  const [created, setCreated] = useState(false)
  return (
    <div className="grid gap-3">
      <Sweep ref={sweep} style={{ position: "relative", height: 220, borderRadius: 20, overflow: "hidden" }}>
        <div className="surface-card grid h-full place-items-center rounded-[20px] p-6 text-center">
          {created
            ? (
              <div className="grid justify-items-center gap-3">
                <Icon icon={GrantGlyph} size={32} className="text-fg-1" />
                <span className="font-display text-[28px] text-heading-gradient">First grant created</span>
                <span className="text-sm text-fg-3">trading-agent can spend up to 500 USDC a day on Base.</span>
              </div>
            )
            : (
              <div className="grid justify-items-center gap-3">
                <Icon icon={GrantGlyph} size={32} className="text-fg-3" />
                <span className="text-sm text-fg-3">No grants yet</span>
              </div>
            )}
        </div>
      </Sweep>
      <div className="flex gap-2">
        <Button
          variant="primary"
          size="sm"
          onClick={() => void sweep.current?.play({ change: () => setCreated(true) })}
        >
          <Icon icon={CheckIcon} /> Grant.create
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setCreated(false)}>Reset</Button>
      </div>
    </div>
  )
}

export default function MotionDemo() {
  const [run, setRun] = useState(0)
  return (
    <div className="grid gap-6">
      <Preview label="Curves · lib/motion" className="grid grid-cols-4 gap-3 p-4">
        {Object.entries(ease).map(([name, points]) => <Curve key={name} name={name} points={points} />)}
        <div className="col-span-full flex flex-wrap gap-x-6 gap-y-1 font-mono text-[11px] text-fg-3">
          {Object.entries(duration).map(([name, s]) => <span key={name}>{name} {s * 1000}ms</span>)}
        </div>
      </Preview>

      <Preview label="Reveal · staggered 60ms" className="grid justify-stretch gap-3 p-4">
        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => setRun((n) => n + 1)}>
            <Icon icon={RefreshIcon} /> Replay
          </Button>
        </div>
        <RevealGroup key={run} className="grid grid-cols-2 gap-3">
          {GRANTS.map(([agent, scope, expires]) => (
            <RevealItem key={agent} className="surface-card flex items-center gap-3 rounded-2xl p-4">
              <span className="glass relative grid size-8 place-items-center rounded-[10px] text-fg-1">
                <Icon icon={AgentIcon} />
              </span>
              <span className="grid flex-1 gap-0.5">
                <span className="text-sm text-fg-1">{agent}</span>
                <span className="text-[12px] text-fg-3">{scope}</span>
              </span>
              <span className="font-mono text-[11px] text-fg-3">{expires}</span>
            </RevealItem>
          ))}
        </RevealGroup>
        <Reveal key={`r${run}`} delay={0.4} className="text-sm text-fg-3">
          Four grants, one after another.
        </Reveal>
      </Preview>

      <div className="grid grid-cols-2 gap-6">
        <Preview label="Text morph and ticker" className="block p-6">
          <LiveStatus />
        </Preview>
        <Preview label="Milestone sweep" className="block p-6">
          <Milestone />
        </Preview>
      </div>
    </div>
  )
}
