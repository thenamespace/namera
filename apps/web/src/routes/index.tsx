import { createFileRoute } from "@tanstack/react-router"
import { BuiltWith } from "../features/landing/sections/built-with.tsx"
import { ClosingCta } from "../features/landing/sections/cta.tsx"
import { Developer } from "../features/landing/sections/developer.tsx"
import { HeroMark } from "../features/landing/sections/hero-mark.tsx"
import { HowItWorks } from "../features/landing/sections/how-it-works.tsx"
import { Integrate } from "../features/landing/sections/integrate.tsx"
import { Logos } from "../features/landing/sections/logos.tsx"
import { Requests } from "../features/landing/sections/requests.tsx"
import { Security } from "../features/landing/sections/security.tsx"
import { Footer } from "../features/shell/footer.tsx"
import { seo } from "../lib/seo.ts"
import { absoluteUrl, site } from "../lib/site.ts"
import { graph, sdk, websiteId } from "../lib/structured-data.ts"

export const Route = createFileRoute("/")({
  head: () =>
    seo({
      path: "/",
      imageAlt: "Namera: give agents a budget, not your keys",
      jsonLd: graph({
        "@type": "WebPage",
        "@id": absoluteUrl("/#webpage"),
        url: absoluteUrl("/"),
        name: "Namera: the permission layer for your wallet",
        description: site.description,
        isPartOf: { "@id": websiteId },
        about: { "@id": absoluteUrl("/#sdk") }
      }, sdk())
    }),
  component: Home
})

function Home() {
  return (
    <>
      <main id="main">
        <HeroMark />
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
