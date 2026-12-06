import { Section, SectionTitle } from "../primitives.tsx"
import { AgentsDashboard } from "../ui/agents-dashboard.tsx"

export function Control() {
  return (
    <Section className="grid gap-12">
      <SectionTitle
        title="Turn any agent off, everywhere"
        lede="See what each agent spent and where it runs. One signature revokes it on every chain at once."
      />
      <div className="mx-auto w-full max-w-4xl">
        <AgentsDashboard />
      </div>
    </Section>
  )
}
