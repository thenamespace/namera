import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense } from "react"
import { LazyMount } from "../lazy-mount.tsx"
import { Display } from "../primitives.tsx"
import { SetupPromptButton } from "../ui/setup-prompt-button.tsx"

// The render (three.js and postprocessing) loads once the page is idle; the box it fills is sized up front.
const MarkHero = lazy(() => import("@namera-ai/ui/three/hero").then((module) => ({ default: module.MarkHero })))

/** The hero with Namera's mark: the copy on the left, the mark assembling in a spotlight on the right. */
export function HeroMark() {
  return (
    <section className="relative isolate overflow-hidden lg:min-h-[calc(100svh-4rem)]">
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:px-12">
        <div className="relative z-1 grid justify-items-start gap-7 pt-20 pb-6 lg:pt-8 lg:pb-40">
          <Display as="h1" className="text-[clamp(44px,5.4vw,84px)] leading-[1.02]">
            Give agents a budget, <em>not</em> your keys
          </Display>
          <p className="m-0 max-w-[42ch] text-[17px] leading-relaxed text-fg-2 sm:text-[18px]">
            Namera is the permission layer for your wallets. Agents spend within the limits you set, enforced on-chain.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="lg" render={<Link to="/docs/$" params={{ _splat: "sdk/quickstart" }} />}>
              Get started
            </Button>
            <SetupPromptButton />
          </div>
        </div>
        {
          /* On wide screens the render fills the section's right side, its edges fading into the page, so the light
            falls from the top of the screen instead of stopping at a box. */
        }
        <div className="relative aspect-square w-full [mask-image:linear-gradient(90deg,transparent,#000_16%,#000_84%,transparent),linear-gradient(transparent,#000_8%,#000_72%,transparent)] [mask-composite:intersect] max-lg:-mt-10 max-lg:max-h-[440px] lg:absolute lg:-top-16 lg:bottom-16 lg:right-0 lg:aspect-auto lg:w-[56%]">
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
