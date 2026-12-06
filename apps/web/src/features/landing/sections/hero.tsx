import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense } from "react"
import { site } from "../../../lib/site.ts"
import { LazyMount } from "../lazy-mount.tsx"
import { Display, InstallPill, Lede } from "../primitives.tsx"

// The WebGL render (three.js and postprocessing) loads after the page is idle; the text is the first paint.
const MarkHero = lazy(() => import("@namera-ai/ui/three/hero").then((module) => ({ default: module.MarkHero })))

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-line-1">
      <LazyMount className="absolute inset-0 -z-10 md:left-[38%]" margin="0px">
        <Suspense fallback={null}>
          <MarkHero className="size-full animate-[hero-in_1.2s_var(--ease-glide)_both] motion-reduce:animate-none" />
        </Suspense>
      </LazyMount>
      {/* Keeps the text readable where the render runs behind it on small screens. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-black via-black/80 to-transparent md:via-black/40"
      />
      <div className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl content-center gap-8 px-5 py-24 sm:px-8">
        <span className="font-mono text-label text-fg-3 uppercase">Session keys for AI agents</span>
        <Display as="h1" className="max-w-[12ch]">
          Permissions <em>for</em> agents.
        </Display>
        <Lede>
          Give an AI agent a key that can only do what you allow. Your smart account enforces every rule on-chain, and
          one signature revokes it on every chain.
        </Lede>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="lg" render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}>
            Get started
          </Button>
          <InstallPill command={site.install} />
        </div>
        <p className="m-0 font-mono text-[12px] text-fg-4">
          Kernel 3.3 · ERC-7579 · Apache-2.0 · unaudited release candidate
        </p>
      </div>
    </section>
  )
}
