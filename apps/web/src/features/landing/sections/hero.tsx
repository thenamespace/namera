import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ArrowRightIcon, CheckIcon, CopyIcon } from "@namera-ai/ui/icons/set"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense, useRef, useState } from "react"
import { setupPrompt } from "../copy.ts"
import { LazyMount } from "../lazy-mount.tsx"
import { Display } from "../primitives.tsx"

// The render (three.js and postprocessing), the agents and their log load once the page is idle.
const HeroScene = lazy(() => import("../ui/hero-scene.tsx").then((module) => ({ default: module.HeroScene })))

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

export function Hero() {
  const stage = useRef<HTMLDivElement>(null)
  return (
    <section className="relative isolate overflow-hidden">
      {/* The render, the agents and the log fill the section once the page is idle; nothing they draw takes space. */}
      <LazyMount className="absolute inset-0" margin="0px">
        <Suspense fallback={null}>
          <HeroScene stage={stage} />
        </Suspense>
      </LazyMount>
      <div className="relative z-1 mx-auto grid max-w-3xl justify-items-center gap-6 px-5 pt-14 text-center sm:px-8 lg:pt-16">
        <Link
          to="/docs/$"
          params={{ _splat: "quickstart" }}
          className="group inline-flex items-center gap-2 rounded-full border border-line-1 bg-ink-1 py-1 pr-2.5 pl-3 text-[13px] text-fg-2 no-underline transition-colors hover:text-fg-1 focus-ring"
        >
          <span className="size-1.5 rounded-full bg-[#9d8cff]" />
          Namera v2 release candidate
          <Icon icon={ArrowRightIcon} size={14} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Display as="h1" className="text-[clamp(42px,5.2vw,76px)] leading-[1.02]">
          Give agents a budget, <br className="max-sm:hidden" />
          <em>not</em> your keys
        </Display>
        <p className="m-0 max-w-[52ch] text-[17px] leading-relaxed text-fg-2 sm:text-[18px]">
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
      {/* The layers are framed in this box. */}
      <div ref={stage} className="h-[300px] sm:h-[380px] lg:h-[420px]" />
      {/* Room for the decision log, on screens too narrow for the agent cards. */}
      <div className="h-[184px] min-[1360px]:hidden" />
    </section>
  )
}
