import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { Section, SectionTitle } from "../primitives.tsx"
import { AgentTerminal, ApprovalCard } from "../ui/request-flow.tsx"

export function Requests() {
  return (
    <Section className="grid gap-14">
      <SectionTitle
        tile="mcp"
        title="Agents can ask for access"
        lede="An agent proposes exactly the permissions it needs. You review them in plain language, adjust if you like, and approve with a passkey."
      >
        <Button variant="secondary" render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}>
          How requests work
        </Button>
      </SectionTitle>
      <div className="relative grid gap-6 md:grid-cols-2">
        <AgentTerminal />
        <ApprovalCard />
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 hidden size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#0a0a0c] text-fg-3 shadow-[inset_0_0_0_1px_var(--line-2)] md:grid"
        >
          →
        </div>
      </div>
    </Section>
  )
}
