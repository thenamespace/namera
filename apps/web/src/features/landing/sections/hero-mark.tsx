import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense } from "react"
import { LazyMount } from "../lazy-mount.tsx"
import { Display } from "../primitives.tsx"
import { SetupPromptButton } from "../ui/setup-prompt-button.tsx"

// The live mark (three.js) loads once the page is idle; its box is sized up front, so nothing shifts.
const MarkHero = lazy(() => import("@namera-ai/ui/three/hero").then((module) => ({ default: module.MarkHero })))

/** Both ground layers fade out towards the bottom of the screen, as on Resend's hero. */
const groundMask = { maskImage: "linear-gradient(to top, transparent 15%, black 25%)" }

/**
 * The hero with Namera's mark: the copy on the left, the mark turning slowly in studio light on the right. Its
 * ground is two layers made in the art studio, a dark satin floor and a beam of light from the top right, and it runs
 * up under the transparent header.
 */
export function HeroMark() {
  return (
    <section className="relative isolate -mt-16 overflow-hidden pt-16 md:h-svh md:max-h-[950px] md:pt-0">
      <img
        src="/hero/floor.jpg"
        alt=""
        width={1920}
        height={1080}
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-svh w-full object-cover opacity-80 select-none md:block"
        style={groundMask}
      />
      <img
        src="/hero/light.webp"
        alt=""
        width={1920}
        height={1080}
        className="pointer-events-none absolute inset-x-0 -top-20 -z-10 hidden h-svh w-full object-cover select-none md:block"
        style={groundMask}
      />
      <div className="mx-auto grid h-full max-w-7xl items-center gap-6 px-5 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:px-12">
        <div className="relative z-1 grid justify-items-start gap-7 pt-20 pb-6 md:pt-16 md:pb-12">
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
        <div className="relative mx-auto aspect-square w-full max-w-[380px] md:max-w-[560px]">
          <LazyMount className="absolute inset-0" margin="0px">
            <Suspense fallback={null}>
              <MarkHero className="size-full animate-[fade-in_0.8s_var(--ease-glide)_both]" />
            </Suspense>
          </LazyMount>
        </div>
      </div>
    </section>
  )
}
