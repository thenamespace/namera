import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense } from "react"
import { LazyMount } from "../lazy-mount.tsx"
import { Display } from "../primitives.tsx"

// The dither field (a WebGL shader) loads as the section nears; the text never waits on it.
const Dither = lazy(() => import("@namera-ai/ui/surfaces/dither").then((module) => ({ default: module.Dither })))

// Fade the field out towards the edges, so it sits behind the copy like a glow rather than a panel.
const fieldMask = {
  maskImage: "radial-gradient(ellipse 60% 70% at 50% 55%, #000 15%, transparent 75%)"
} as const

export function ClosingCta() {
  return (
    <section data-section="closing-cta" className="relative isolate overflow-hidden px-5 py-40 sm:px-8">
      <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-55" style={fieldMask}>
        <LazyMount margin="400px" className="size-full">
          <Suspense fallback={null}>
            <Dither shape="warp" size={2} className="size-full animate-[fade-in_1.4s_var(--ease-glide)_both]" />
          </Suspense>
        </LazyMount>
      </div>
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -z-10 h-px w-[min(720px,90%)] -translate-x-1/2 bg-linear-to-r from-transparent via-white/20 to-transparent"
      />
      <div className="mx-auto grid max-w-4xl justify-items-center gap-8 text-center">
        <Display className="text-[clamp(48px,7vw,96px)] leading-[0.98]">
          Hand over a budget.
          <br />
          <em>Keep</em> the keys.
        </Display>
        <p className="m-0 max-w-[44ch] text-[17px] leading-relaxed text-fg-2">
          Set up your first agent with limits in a few minutes.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            variant="primary"
            size="lg"
            data-cta="get-started"
            render={<Link to="/docs/$" params={{ _splat: "sdk/quickstart" }} />}
          >
            Get started
          </Button>
          <Button
            variant="secondary"
            size="lg"
            data-cta="read-docs"
            render={<Link to="/docs/$" params={{ _splat: "sdk" }} />}
          >
            Read the docs
          </Button>
        </div>
      </div>
    </section>
  )
}
