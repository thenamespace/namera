import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ArrowRightIcon, CheckIcon, CopyIcon } from "@namera-ai/ui/icons/set"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense, useState } from "react"
import { setupPrompt } from "../copy.ts"
import { LazyMount } from "../lazy-mount.tsx"
import { Display } from "../primitives.tsx"
import { ActivityLog, AgentCard, useAgentActivity } from "../ui/hero-activity.tsx"

// The render (three.js and postprocessing) loads once the page is idle; the box it fills is sized up front.
const LayerHero = lazy(() => import("@namera-ai/ui/three/layer-hero").then((module) => ({ default: module.LayerHero })))

function SetupPromptButton() {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      variant="ghost"
      size="lg"
      onClick={() => {
        void navigator.clipboard.writeText(setupPrompt).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1600)
        })
      }}
    >
      <Icon icon={copied ? CheckIcon : CopyIcon} size={15} className={copied ? "text-allow" : undefined} />
      {copied ? "Prompt copied" : "Setup prompt"}
    </Button>
  )
}

// Fade the render into the page: briefly at the top and bottom, softly at the sides.
const sceneFade = {
  maskImage:
    "linear-gradient(180deg, transparent, #000 8%, #000 90%, transparent), linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)",
  maskComposite: "intersect"
} as const

export function Hero() {
  const activity = useAgentActivity()
  const cards = activity.agents.map((state, i) => <AgentCard key={state.name} index={i} state={state} />)
  return (
    <section className="relative isolate overflow-hidden">
      <div className="relative z-1 mx-auto grid max-w-5xl justify-items-center gap-7 px-5 pt-16 text-center sm:px-8 lg:pt-20">
        <Link
          to="/docs/$"
          params={{ _splat: "quickstart" }}
          className="group inline-flex items-center gap-2 rounded-full border border-line-1 bg-ink-1 py-1 pr-2.5 pl-3 text-[13px] text-fg-2 no-underline transition-colors hover:text-fg-1 focus-ring"
        >
          <span className="size-1.5 rounded-full bg-[#9d8cff]" />
          Namera v2 release candidate
          <Icon icon={ArrowRightIcon} size={14} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Display as="h1" className="text-[clamp(44px,6vw,84px)] leading-[1.02]">
          Give agents a budget, <br className="max-sm:hidden" />
          <em>not</em> your keys
        </Display>
        <p className="m-0 max-w-[50ch] text-[18px] leading-relaxed text-fg-2">
          Namera is the permission layer between your agents and Ethereum. Set how much they can spend, on what, and for
          how long. Your smart account enforces it on-chain.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button variant="primary" size="lg" render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}>
            Get started
          </Button>
          <SetupPromptButton />
        </div>
      </div>
      <div className="relative mt-2 h-[340px] w-full sm:h-[480px] lg:h-[640px]">
        <div className="absolute inset-0">
          <LazyMount className="absolute inset-0" margin="0px">
            <Suspense fallback={null}>
              <LayerHero
                className="size-full animate-[fade-in_1.4s_var(--ease-glide)_both]"
                canvasStyle={sceneFade}
                agents={cards}
                onFire={activity.onFire}
                onDecision={activity.onDecision}
              />
            </Suspense>
          </LazyMount>
        </div>
      </div>
      {/* Small screens hide the floating cards and list the decisions under the render instead. */}
      <ActivityLog entries={activity.log} className="mx-5 -mt-8 h-[184px] md:hidden" />
    </section>
  )
}
