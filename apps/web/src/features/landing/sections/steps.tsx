import type { ReactNode } from "react"
import { Section, SectionTitle } from "../primitives.tsx"
import { ActivityCard, ApproveCard, RulesCard } from "../ui/steps-cards.tsx"

const steps: ReadonlyArray<{ readonly title: string; readonly body: string; readonly card: ReactNode }> = [
  {
    title: "Set the rules",
    body: "Choose what the agent can do, how much it can spend, and for how long.",
    card: <RulesCard />
  },
  {
    title: "Approve once",
    body: "Sign with your passkey. The agent gets its own key, never yours.",
    card: <ApproveCard />
  },
  {
    title: "Let it work",
    body: "Everything inside the rules goes through. Everything else is refused.",
    card: <ActivityCard />
  }
]

export function Steps() {
  return (
    <Section className="grid gap-14">
      <SectionTitle
        title="Rules your agent can't break"
        lede="An agent gets exactly the access you give it. Your account checks every transaction, so a bug or a bad prompt can't go further."
      />
      <ol className="m-0 grid list-none gap-6 p-0 lg:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="grid content-start gap-6">
            <div className="grid h-[264px] [&>*]:h-full">{step.card}</div>
            <div className="grid gap-1.5 px-1">
              <span className="font-mono text-[12px] text-fg-4">0{index + 1}</span>
              <h3 className="m-0 text-[18px] font-medium tracking-[-0.02em] text-fg-1">{step.title}</h3>
              <p className="m-0 text-[15px] leading-relaxed text-fg-3">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}
