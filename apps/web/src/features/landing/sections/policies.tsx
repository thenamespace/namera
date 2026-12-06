import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { Section, SectionTitle } from "../primitives.tsx"
import { PolicyPlayground } from "../ui/policy-playground.tsx"

export function Policies() {
  return (
    <Section id="policies" className="grid gap-12">
      <SectionTitle
        title="Change a rule, see what happens"
        lede="These are the checks your account runs before any money moves. Limits, allowed payees, rate limits and more, combined however you need."
      />
      <PolicyPlayground />
      <div className="flex justify-center">
        <Button variant="secondary" render={<Link to="/policies" />}>See every policy</Button>
      </div>
    </Section>
  )
}
