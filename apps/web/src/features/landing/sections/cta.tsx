import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense } from "react"
import { site } from "../../../lib/site.ts"
import { LazyMount } from "../lazy-mount.tsx"
import { Display, InstallPill } from "../primitives.tsx"

const DitherField = lazy(() =>
  import("@namera-ai/ui/surfaces/dither-field").then((module) => ({ default: module.DitherField }))
)

export function ClosingCta() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 pb-24 sm:px-8">
      <div className="relative isolate grid min-h-[480px] content-center justify-items-start gap-8 overflow-hidden rounded-[28px] p-8 shadow-hairline sm:p-14">
        <LazyMount className="absolute inset-0 -z-10" margin="200px">
          <Suspense fallback={null}>
            <DitherField className="size-full opacity-50" />
          </Suspense>
        </LazyMount>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-black via-black/85 to-black/20" />
        <Display className="max-w-[14ch] text-[clamp(40px,5.4vw,72px)] leading-[1]">
          Give your agent a key, <em>not</em> your keys.
        </Display>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="lg" render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}>
            Read the quickstart
          </Button>
          <InstallPill command={site.install} />
        </div>
      </div>
    </section>
  )
}
