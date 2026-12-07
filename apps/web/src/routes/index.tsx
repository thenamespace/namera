import { createFileRoute } from "@tanstack/react-router"
import { BuiltWith } from "../features/landing/sections/built-with.tsx"
import { ClosingCta } from "../features/landing/sections/cta.tsx"
import { Developer } from "../features/landing/sections/developer.tsx"
import { HeroMark } from "../features/landing/sections/hero-mark.tsx"
import { Hero } from "../features/landing/sections/hero.tsx"
import { HowItWorks } from "../features/landing/sections/how-it-works.tsx"
import { Integrate } from "../features/landing/sections/integrate.tsx"
import { Logos } from "../features/landing/sections/logos.tsx"
import { Requests } from "../features/landing/sections/requests.tsx"
import { Security } from "../features/landing/sections/security.tsx"
import { Footer } from "../features/shell/footer.tsx"
import { seo } from "../lib/seo.ts"

export const Route = createFileRoute("/")({
  head: () => seo({ path: "/" }),
  // `?hero=layers` shows the permission-layers hero; the mark hero is the default for now.
  validateSearch: (search: Record<string, unknown>): { hero?: "layers" } =>
    search["hero"] === "layers" ? { hero: "layers" } : {},
  component: Home
})

function Home() {
  const { hero } = Route.useSearch()
  return (
    <>
      <main id="main">
        {hero === "layers" ? <Hero /> : <HeroMark />}
        <Logos />
        <HowItWorks />
        <Integrate />
        <Developer />
        <Requests />
        <Security />
        <BuiltWith />
        <ClosingCta />
      </main>
      <Footer />
    </>
  )
}
