import { RequestFlow } from "@namera-ai/ui/illustrations/request-flow"
import { Section, SectionTitle } from "../primitives.tsx"

export function Requests() {
  return (
    <Section data-section="requests" className="grid gap-14">
      <SectionTitle
        tile="mcp"
        title="Agents can ask for access"
        lede="An agent requests what it needs. You see it in plain language and approve it with a passkey."
      />
      <RequestFlow />
    </Section>
  )
}
