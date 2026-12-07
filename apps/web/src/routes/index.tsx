import { createFileRoute } from "@tanstack/react-router"
import { BuiltWith } from "../features/landing/sections/built-with.tsx"
import { Control } from "../features/landing/sections/control.tsx"
import { ClosingCta } from "../features/landing/sections/cta.tsx"
import { Developer } from "../features/landing/sections/developer.tsx"
import { Hero } from "../features/landing/sections/hero.tsx"
import { HowItWorks } from "../features/landing/sections/how-it-works.tsx"
import { Integrate } from "../features/landing/sections/integrate.tsx"
import { Logos } from "../features/landing/sections/logos.tsx"
import { Requests } from "../features/landing/sections/requests.tsx"
import { Rules } from "../features/landing/sections/rules.tsx"
import { Security } from "../features/landing/sections/security.tsx"
import { Workloads } from "../features/landing/sections/workloads.tsx"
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
        <Logos />
        <HowItWorks />
        <Integrate />
        <Developer />
        <Requests />
        <Rules />
        <Workloads />
        <Security />
        <Control />
        <BuiltWith />
        <ClosingCta />
      </main>
      <Footer wordmark />
    </>
  )
}
