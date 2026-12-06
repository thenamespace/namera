import { createFileRoute } from "@tanstack/react-router"
import { Agents } from "../features/landing/sections/agents.tsx"
import { Code } from "../features/landing/sections/code.tsx"
import { ClosingCta } from "../features/landing/sections/cta.tsx"
import { Ecosystem } from "../features/landing/sections/ecosystem.tsx"
import { Guarantees } from "../features/landing/sections/guarantees.tsx"
import { Hero } from "../features/landing/sections/hero.tsx"
import { HowItWorks } from "../features/landing/sections/how-it-works.tsx"
import { LivePolicy } from "../features/landing/sections/live-policy.tsx"
import { Registry } from "../features/landing/sections/registry.tsx"
import { RunsOn } from "../features/landing/sections/runs-on.tsx"
import { Security } from "../features/landing/sections/security.tsx"
import { Footer } from "../features/shell/footer.tsx"
import { seo } from "../lib/seo.ts"

export const Route = createFileRoute("/")({
  head: () => seo({ path: "/" }),
  component: Home
})

function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <RunsOn />
        <HowItWorks />
        <Code />
        <LivePolicy />
        <Registry />
        <Guarantees />
        <Security />
        <Ecosystem />
        <Agents />
        <ClosingCta />
      </main>
      <Footer />
    </>
  )
}
