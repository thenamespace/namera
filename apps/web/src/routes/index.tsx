import { Button } from "@namera-ai/ui/components/ui/button"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Display, InstallPill, Lede, Section, SectionHeader } from "../features/landing/primitives.tsx"
import { Footer } from "../features/shell/footer.tsx"
import { seo } from "../lib/seo.ts"
import { site } from "../lib/site.ts"

export const Route = createFileRoute("/")({
  head: () => seo({ path: "/" }),
  component: Home
})

// Phase 1: the hero and the section primitives. Phase 2 builds the rest of the page (plan 029).
function Home() {
  return (
    <>
      <main id="main">
        <Section className="grid min-h-[78dvh] content-center gap-8 pt-16">
          <Display as="h1">
            Permissions <em>for</em> agents.
          </Display>
          <Lede>
            Give an AI agent a key that can only do what you allow. Enforced on-chain by your smart account, revocable
            on every chain in one signature.
          </Lede>
          <div className="flex flex-wrap items-center gap-3">
            <InstallPill command={site.install} />
            <Button variant="primary" size="lg" render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}>
              Get started
            </Button>
            <Button variant="ghost" size="lg" render={<Link to="/policies" />}>
              Browse policies
            </Button>
          </div>
        </Section>
        <Section className="border-t border-line-1">
          <SectionHeader
            eyebrow="How it works"
            title="Deny by default. Allow exactly what the agent needs."
            lede="A session names the calls an agent may make, then limits how much and how often. Every operation is checked by your account before it runs."
          />
        </Section>
      </main>
      <Footer />
    </>
  )
}
