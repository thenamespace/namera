import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { site } from "../../../lib/site.ts"
import { Display, InstallPill } from "../primitives.tsx"
import { IsoStack } from "../visuals/iso-stack.tsx"

export function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-16 pb-20 sm:px-8 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:pt-4">
      <div className="grid justify-items-start gap-7">
        <Link
          to="/docs/$"
          params={{ _splat: "" }}
          className="inline-flex h-7 items-center gap-2 rounded-full bg-ink-2 ps-1 pe-3 text-[12.5px] text-fg-2 shadow-[inset_0_0_0_1px_var(--line-2)] hover:text-fg-1"
        >
          <span className="rounded-full bg-ink-4 px-2 py-0.5 font-mono text-[11px] text-fg-1">v2</span>
          Release candidate, now on Base
        </Link>
        <Display as="h1" className="max-w-[11ch]">
          Permissions <em>for</em> AI agents
        </Display>
        <p className="m-0 max-w-[44ch] text-[18px] leading-relaxed text-fg-2">
          Give an agent its own key, with the limits you choose. Your account enforces them on every transaction.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="lg" render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}>
            Get started
          </Button>
          <InstallPill command={site.install} />
        </div>
      </div>
      <div>
        {/* Labels are too small to read on a phone; the plates alone carry the idea there. */}
        <IsoStack className="mx-auto hidden max-w-[660px] sm:block" />
        <IsoStack labels={false} className="mx-auto max-w-[360px] sm:hidden" />
      </div>
    </section>
  )
}
