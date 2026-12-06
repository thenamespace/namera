import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { Display } from "../primitives.tsx"

export function ClosingCta() {
  return (
    <section className="relative isolate overflow-hidden px-5 py-36 sm:px-8">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 mx-auto h-full max-w-4xl bg-[radial-gradient(50%_55%_at_50%_45%,rgb(143_125_255/0.12),transparent)]"
      />
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -z-10 h-px w-[min(720px,90%)] -translate-x-1/2 bg-linear-to-r from-transparent via-white/25 to-transparent"
      />
      <div className="mx-auto grid max-w-4xl justify-items-center gap-10 text-center">
        <Display className="text-[clamp(48px,7vw,96px)] leading-[0.98]">
          Agents with limits.
          <br />
          Available today.
        </Display>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="primary" size="lg" render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}>
            Get started
          </Button>
          <Button variant="secondary" size="lg" render={<Link to="/docs/$" params={{ _splat: "" }} />}>
            Read the docs
          </Button>
        </div>
      </div>
    </section>
  )
}
