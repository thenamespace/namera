import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { Section, SectionTitle } from "../primitives.tsx"
import { RequestFlow } from "../ui/request-flow.tsx"

const STEPS = [
  ["The agent asks", "It proposes exactly the permissions it needs."],
  ["You review", "In plain words, and adjust them if you like."],
  ["You approve", "With your passkey. The agent gets its session."]
] as const

export function Requests() {
  return (
    <Section className="grid gap-14">
      <SectionTitle
        tile="mcp"
        title="Agents can ask for access"
        lede="An agent requests what it needs. You see it in plain language and approve it with a passkey."
      >
        <Button variant="secondary" render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}>
          How requests work
        </Button>
      </SectionTitle>
      <div className="grid gap-10">
        <RequestFlow />
        <ol className="m-0 grid list-none gap-6 p-0 sm:grid-cols-3">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="grid gap-1.5 border-t border-line-1 pt-4">
              <span className="font-mono text-[12px] text-fg-4">0{i + 1}</span>
              <span className="text-[15px] font-medium text-fg-1">{title}</span>
              <span className="text-[14px] leading-relaxed text-fg-3">{body}</span>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
