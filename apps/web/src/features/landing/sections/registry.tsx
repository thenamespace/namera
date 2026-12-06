import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { policyKinds } from "../../../lib/taxonomy.ts"
import { kindLabels, policySummaries } from "../data.ts"
import { Section, SectionHeader } from "../primitives.tsx"

export function Registry() {
  return (
    <Section id="policies" className="grid gap-12">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeader
          eyebrow="Policies"
          title="Fourteen rules, combined as you need."
          lede="Call policies say what the agent may call. Limits cap how much and how often. Signing and execution policies cover the rest."
        />
        <Button variant="secondary" render={<Link to="/policies" />}>Browse the registry</Button>
      </div>
      <div className="grid gap-px overflow-hidden rounded-[22px] bg-line-1 shadow-[inset_0_0_0_1px_var(--line-1)] md:grid-cols-2">
        {policyKinds.map((kind) => (
          <div key={kind} className="grid content-start gap-4 bg-ink-0 p-6 sm:p-8">
            <span className="font-mono text-label text-fg-4 uppercase">{kindLabels[kind]}</span>
            <ul className="m-0 grid list-none gap-3.5 p-0">
              {policySummaries.filter((policy) => policy.kind === kind).map((policy) => (
                <li key={policy.builder} className="grid gap-0.5">
                  <code className="font-mono text-[13px] text-fg-1">{policy.builder}</code>
                  <span className="text-sm text-fg-3">{policy.rule}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}
