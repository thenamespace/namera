import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { Section, SectionTitle } from "../primitives.tsx"
import { PolicyPlayground } from "../ui/policy-playground.tsx"

export function Rules() {
  return (
    <Section className="grid gap-14">
      <SectionTitle
        tile="policy"
        title="Rules you can read"
        lede="Spending limits, allowed recipients, rate limits and expiry, combined as you need. Move a limit and watch the same attempts pass or fail."
      />
      <PolicyPlayground />
      <div className="flex justify-center">
        <Button variant="secondary" render={<Link to="/policies" />}>Explore every policy</Button>
      </div>
    </Section>
  )
}
