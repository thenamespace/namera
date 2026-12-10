import { Button } from "@namera-ai/ui/components/ui/button"
import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { cn } from "@namera-ai/ui/lib/cn"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense, useState } from "react"
import { LazyMount } from "../lazy-mount.tsx"
import { Display } from "../primitives.tsx"
import { SetupPromptButton } from "../ui/setup-prompt-button.tsx"

// For now the hero runs the live WebGL scene; set to false to ship the recorded loop (`MarkLoop`) instead.
const LIVE_SCENE = true
const MarkHero = lazy(() => import("@namera-ai/ui/three/hero").then((module) => ({ default: module.MarkHero })))

/**
 * Both ground layers fade out towards the bottom of the screen, as on Resend's hero. They blend with lighten, so the
 * renders' black ground takes the canvas colour instead of showing as a darker band.
 */
const groundMask = { maskImage: "linear-gradient(to top, transparent 15%, black 25%)" }

/**
 * The mark turning slowly, path-traced offline (the uikit art studio's `?render=hero`) into a looping video, so the
 * page runs no WebGL. Its first frame holds the place until the video plays; under reduced motion only that frame
 * shows. Lighten blends the render's black ground away, so the floor and light show through.
 */
function MarkLoop() {
  const [playing, setPlaying] = useState(false)
  const moving = !useReducedMotion()
  return (
    <div className="relative size-full mix-blend-lighten [mask-image:radial-gradient(closest-side,#000_75%,transparent)]">
      <img
        src="/hero/mark.webp"
        alt=""
        width={1000}
        height={1000}
        fetchPriority="high"
        className="absolute inset-0 size-full"
      />
      {moving && (
        <video
          src="/hero/mark.mp4"
          width={1000}
          height={1000}
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          // Server-rendered, it can start before hydration and fire `playing` before React listens; the ref catches that.
          ref={(video) => {
            if (video !== null && !video.paused && video.readyState > 2) setPlaying(true)
          }}
          onPlaying={() =>
            setPlaying(true)}
          className={cn("absolute inset-0 size-full transition-opacity duration-500", !playing && "opacity-0")}
        />
      )}
    </div>
  )
}

/**
 * The hero with Namera's mark: the copy on the left, the mark turning slowly in studio light on the right. Its
 * ground is two layers made in the art studio, a dark satin floor and a beam of light from the top right, and it runs
 * up under the transparent header.
 */
export function HeroMark() {
  return (
    <section
      data-section="hero"
      data-analytics-location="hero"
      className="relative isolate -mt-16 overflow-hidden bg-ink-0 pt-16 md:h-svh md:max-h-[950px] md:pt-0"
    >
      <img
        src="/hero/floor.jpg"
        alt=""
        width={1920}
        height={1080}
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-svh w-full object-cover opacity-80 mix-blend-lighten select-none md:block"
        style={groundMask}
      />
      <img
        src="/hero/light.webp"
        alt=""
        width={1920}
        height={1080}
        className="pointer-events-none absolute inset-x-0 -top-20 -z-10 hidden h-svh w-full object-cover mix-blend-lighten select-none md:block"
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
            <Button
              variant="primary"
              size="lg"
              data-cta="get-started"
              render={<Link to="/docs/$" params={{ _splat: "sdk/quickstart" }} />}
            >
              Get started
            </Button>
            <SetupPromptButton />
          </div>
        </div>
        <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[380px] md:max-w-[600px]">
          {LIVE_SCENE ?
            (
              <LazyMount className="absolute inset-0" margin="0px">
                <Suspense fallback={null}>
                  <MarkHero className="size-full animate-[fade-in_0.8s_var(--ease-glide)_both]" />
                </Suspense>
              </LazyMount>
            ) :
            <MarkLoop />}
        </div>
      </div>
    </section>
  )
}
