import { createFileRoute } from "@tanstack/react-router"
import { Agents } from "../features/landing/sections/agents.tsx"
import { Code } from "../features/landing/sections/code.tsx"
import { Control } from "../features/landing/sections/control.tsx"
import { ClosingCta } from "../features/landing/sections/cta.tsx"
import { Ecosystem } from "../features/landing/sections/ecosystem.tsx"
import { Features } from "../features/landing/sections/features.tsx"
import { Hero } from "../features/landing/sections/hero.tsx"
import { Policies } from "../features/landing/sections/policies.tsx"
import { RunsOn } from "../features/landing/sections/runs-on.tsx"
import { Steps } from "../features/landing/sections/steps.tsx"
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
        <Steps />
        <Policies />
        <Code />
        <Control />
        <Features />
        <Ecosystem />
        <Agents />
        <ClosingCta />
      </main>
      <Footer wordmark />
    </>
  )
}
