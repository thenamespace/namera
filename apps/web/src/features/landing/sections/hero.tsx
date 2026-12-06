import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CopyIcon } from "@namera-ai/ui/icons/set"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense, useState } from "react"
import { setupPrompt } from "../copy.ts"
import { LazyMount } from "../lazy-mount.tsx"
import { Display } from "../primitives.tsx"

// The render (three.js and postprocessing) loads once the page is idle; the box it fills is sized up front.
const MarkHero = lazy(() => import("@namera-ai/ui/three/hero").then((module) => ({ default: module.MarkHero })))

/** Soft light falling from the top right, behind the render. Pure CSS. */
function Rays() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-1/3 right-[-10%] h-[140%] w-[70%] rotate-[24deg] bg-[repeating-linear-gradient(90deg,transparent_0_46px,rgb(255_255_255/0.035)_46px_90px)] [mask:linear-gradient(180deg,#000,transparent_75%)] blur-[18px] animate-[rays_14s_ease-in-out_infinite_alternate] motion-reduce:animate-none" />
      <div className="absolute top-[8%] right-[18%] size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(170_160_255/0.12),transparent)]" />
    </div>
  )
}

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
  return (
    <section className="relative isolate overflow-hidden">
      <Rays />
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 sm:px-8 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="relative z-1 grid justify-items-start gap-7 pt-20 pb-6 lg:py-24">
          <Display as="h1" className="max-w-[10ch]">
            Permissions <em>for</em> AI agents
          </Display>
          <p className="m-0 max-w-[42ch] text-[18px] leading-relaxed text-fg-2">
            Give agents their own keys, with spending limits, allowed actions and an expiry. Enforced on-chain by your
            smart account.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="lg" render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}>
              Get started
            </Button>
            <SetupPromptButton />
          </div>
        </div>
        <div className="relative aspect-square w-full max-lg:-mt-10 max-lg:max-h-[420px]">
          <LazyMount className="absolute inset-0" margin="0px">
            <Suspense fallback={null}>
              <MarkHero className="size-full animate-[fade-in_1.4s_var(--ease-glide)_both]" />
            </Suspense>
          </LazyMount>
        </div>
      </div>
    </section>
  )
}
