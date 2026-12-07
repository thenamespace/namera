import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CopyIcon } from "@namera-ai/ui/icons/set"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense, useRef, useState } from "react"
import { setupPrompt } from "../copy.ts"
import { LazyMount } from "../lazy-mount.tsx"
import { Display } from "../primitives.tsx"

// The render (three.js and postprocessing), the agents and their log load once the page is idle.
const HeroScene = lazy(() => import("../ui/hero-scene.tsx").then((module) => ({ default: module.HeroScene })))
// The label morph (~20 KB) loads when the button is first hovered or focused, before it can be clicked.
const TextMorph = lazy(() => import("torph/react").then((module) => ({ default: module.TextMorph })))

function SetupPromptButton() {
  const [copied, setCopied] = useState(false)
  const [morph, setMorph] = useState(false)
  const label = copied ? "Prompt copied" : "Setup prompt"
  return (
    <Button
      variant="ghost"
      size="lg"
      onPointerEnter={() => setMorph(true)}
      onFocus={() => setMorph(true)}
      onClick={() => {
        void navigator.clipboard.writeText(setupPrompt).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1600)
        })
      }}
    >
      <Icon icon={copied ? CheckIcon : CopyIcon} size={15} />
      {morph ?
        (
          <Suspense fallback={label}>
            <TextMorph>{label}</TextMorph>
          </Suspense>
        ) :
        label}
    </Button>
  )
}

export function Hero() {
  const stage = useRef<HTMLDivElement>(null)
  return (
    <section className="relative isolate flex flex-col overflow-hidden lg:h-[calc(100svh-4rem)] lg:min-h-[720px]">
      {/* The render, the agents and the log fill the section once the page is idle; nothing they draw takes space. */}
      <LazyMount className="absolute inset-0" margin="0px">
        <Suspense fallback={null}>
          <HeroScene stage={stage} />
        </Suspense>
      </LazyMount>
      <div className="relative z-1 mx-auto grid max-w-3xl justify-items-center gap-6 px-5 pt-20 text-center sm:px-8 lg:pt-28">
        <Display as="h1" className="text-[clamp(42px,5.2vw,76px)] leading-[1.02]">
          Give agents a budget, <br className="max-sm:hidden" />
          <em>not</em> your keys
        </Display>
        <p className="m-0 max-w-[46ch] text-[17px] leading-relaxed text-balance text-fg-2 sm:text-[18px]">
          Namera is the permission layer for your wallets. Agents spend within the limits you set, enforced on-chain.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button variant="primary" size="lg" render={<Link to="/docs/$" params={{ _splat: "sdk/quickstart" }} />}>
            Get started
          </Button>
          <SetupPromptButton />
        </div>
      </div>
      {/* The layers are framed in this box. */}
      <div ref={stage} className="h-[300px] sm:h-[380px] lg:h-auto lg:min-h-[300px] lg:flex-1" />
      {/* Room for the decision log, on screens too narrow for the agents' cursors. */}
      <div className="h-[184px] min-[1320px]:hidden" />
    </section>
  )
}
