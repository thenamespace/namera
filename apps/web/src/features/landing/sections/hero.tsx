import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense, useRef } from "react"
import { LazyMount } from "../lazy-mount.tsx"
import { Display } from "../primitives.tsx"
import { SetupPromptButton } from "../ui/setup-prompt-button.tsx"

// The render (three.js and postprocessing), the agents and their log load once the page is idle.
const PermissionLayers = lazy(() =>
  import("@namera-ai/ui/illustrations/permission-layers/permission-layers").then((module) => ({
    default: module.PermissionLayers
  }))
)
/**
 * The hero with the permission layers: agents send operations at Namera's layer above the chains. Not mounted for now
 * (the home page shows the mark hero); kept to bring back.
 */
export function Hero() {
  const stage = useRef<HTMLDivElement>(null)
  return (
    <section className="relative isolate flex flex-col overflow-hidden lg:h-[calc(100svh-4rem)] lg:min-h-[720px]">
      {/* The render, the agents and the log fill the section once the page is idle; nothing they draw takes space. */}
      <LazyMount className="absolute inset-0" margin="0px">
        <Suspense fallback={null}>
          <PermissionLayers stage={stage} />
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
