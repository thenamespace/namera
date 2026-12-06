import { Icon } from "@namera-ai/ui/icons/icon"
import { AgentIcon } from "@namera-ai/ui/icons/set"
import { NumberTicker } from "@namera-ai/ui/motion/number-ticker"
import { TextMorph } from "@namera-ai/ui/motion/text-morph"
import { DitherField } from "@namera-ai/ui/surfaces/dither-field"
import { GodRays } from "@namera-ai/ui/surfaces/god-rays"
import { GrainGradient } from "@namera-ai/ui/surfaces/grain-gradient"
import { LiquidMark } from "@namera-ai/ui/surfaces/liquid-mark"
import { MeshGradient } from "@namera-ai/ui/surfaces/mesh-gradient"
import { NoisePanel } from "@namera-ai/ui/surfaces/noise-panel"
import { PulsingBorder } from "@namera-ai/ui/surfaces/pulsing-border"
import { type ReactNode, useEffect, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description:
    "Generative surfaces in greyscale, one tint at most, with opaque product on top. Each mounts only on screen."
}

const label = "text-label uppercase text-fg-3"
const card = "h-[340px] rounded-[20px] shadow-hairline"

function Caption({ name, spec }: { readonly name: string; readonly spec: string }) {
  return (
    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-linear-to-b from-transparent to-black/85 px-4 pt-10 pb-3.5 text-[13px]">
      <span className="text-fg-1">{name}</span>
      <span className="font-mono text-[11px] text-fg-3">{spec}</span>
    </div>
  )
}

const STEPS = [
  { status: "Checking 5 policies", tone: "text-fg-2", spent: 340 },
  { status: "Allowed", tone: "text-allow", spent: 460 },
  { status: "Checking 5 policies", tone: "text-fg-2", spent: 460 },
  { status: "Blocked · over daily limit", tone: "text-deny", spent: 460 }
] as const

function AgentCard() {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 2000)
    return () => clearInterval(id)
  }, [])
  const { status, tone, spent } = STEPS[step]!
  return (
    <div className="grid w-[min(420px,100%)] gap-4 rounded-[20px] bg-linear-to-b from-[rgb(22_22_25/0.96)] to-[rgb(12_12_14/0.98)] p-5 shadow-lift-3">
      <div className="flex items-center gap-3">
        <span className="glass relative grid size-8 place-items-center rounded-[10px] text-fg-1">
          <Icon icon={AgentIcon} />
        </span>
        <span className="grid flex-1 gap-0.5">
          <span className="text-sm text-fg-1">trading-agent</span>
          <span className="text-[12px] text-fg-3">Session · expires in 6d 23h</span>
        </span>
        <span className="rounded-full bg-active/10 px-2 py-0.5 text-[11px] text-active shadow-[inset_0_0_0_0.75px_rgb(74_163_255/0.35)]">
          Active
        </span>
      </div>
      <div className="flex h-11 items-center gap-2 rounded-xl bg-ink-0 px-3.5 font-mono text-[12.5px] text-fg-1 shadow-hairline">
        <span className="text-fg-3">$</span>
        {step < 2 ? "transfer 120 USDC → 0x7a3f…c91e" : "transfer 80 USDC → 0x1b9e…44a0"}
      </div>
      <div className={`flex h-5 items-center gap-2.5 text-[13.5px] font-medium ${tone}`}>
        <span className="size-[7px] rounded-full bg-current" />
        <TextMorph>{status}</TextMorph>
      </div>
      <div className="grid gap-2.5 border-t-[0.75px] border-line-1 pt-3.5">
        <div className="flex items-center justify-between text-[13px]">
          <span className={label}>Daily spend</span>
          <span className="text-fg-1">
            <NumberTicker value={spent} decimals={2} /> <span className="text-fg-3">/ 500 USDC</span>
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/6">
          <div
            className="h-full rounded-full bg-linear-to-r from-[#8a8a90] to-fg-1 transition-[width] duration-(--duration-slow) ease-glide"
            style={{ width: `${(spent / 500) * 100}%` }}
          />
        </div>
      </div>
    </div>
  )
}

function Tile({ children }: { readonly children: ReactNode }) {
  return <figure className="relative m-0">{children}</figure>
}

export default function SurfacesDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Noise panel · live card on top" className="block p-0">
        <NoisePanel className="rounded-none shadow-none">
          <AgentCard />
        </NoisePanel>
      </Preview>

      <Preview label="Shaders · @paper-design/shaders-react" className="grid grid-cols-2 gap-3 p-3">
        <Tile>
          <GrainGradient className={card} />
          <Caption name="GrainGradient" spec="corners · noise .4" />
        </Tile>
        <Tile>
          <MeshGradient className={card} />
          <Caption name="MeshGradient" spec="ink ramp · swirl .35" />
        </Tile>
        <Tile>
          <DitherField className={card} />
          <Caption name="DitherField" spec="8×8 bayer · the mark's bars" />
        </Tile>
        <Tile>
          <LiquidMark className={card} label="Namera" />
          <Caption name="LiquidMark" spec="MARK_PATHS · liquid metal" />
        </Tile>
        <Tile>
          <GodRays className={card} />
          <Caption name="GodRays" spec="one tint · violet bloom" />
        </Tile>
        <Tile>
          <PulsingBorder className={`${card} grid place-items-center`}>
            <div className="flex w-[min(300px,78%)] items-center gap-3 rounded-2xl bg-ink-2 p-4 shadow-lift-2">
              <span className="glass relative grid size-8 place-items-center rounded-[10px] text-fg-1">
                <Icon icon={AgentIcon} />
              </span>
              <span className="grid gap-0.5">
                <span className="text-sm text-fg-1">research-agent</span>
                <span className="text-[12px] text-fg-3">Signing userOp on Base</span>
              </span>
            </div>
          </PulsingBorder>
          <Caption name="PulsingBorder" spec="tone active · agent is acting" />
        </Tile>
      </Preview>
    </div>
  )
}
