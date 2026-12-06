import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { Display } from "../primitives.tsx"

export function ClosingCta() {
  return (
    <section className="mx-auto grid max-w-4xl justify-items-center gap-9 px-5 py-32 text-center sm:px-8">
      <Display className="text-[clamp(44px,6vw,80px)] leading-[1]">
        Give your agent a key, <em>not</em> your keys.
      </Display>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="primary" size="lg" render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}>
          Get started
        </Button>
        <Button variant="secondary" size="lg" render={<Link to="/docs/$" params={{ _splat: "" }} />}>
          Read the docs
        </Button>
      </div>
    </section>
  )
}
