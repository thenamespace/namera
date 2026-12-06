import { Icon } from "@namera-ai/ui/icons/icon"
import { ActivityIcon, AgentIcon } from "@namera-ai/ui/icons/set"
import type { ReactNode } from "react"
import { MoreLink, Section, SectionTitle } from "../primitives.tsx"
import { Window } from "../ui/window.tsx"
import { AgentsOverview, SpendChart } from "../ui/workload-cards.tsx"

function Card(
  { icon, title, body, children }: {
    readonly icon: typeof AgentIcon
    readonly title: string
    readonly body: string
    readonly children: ReactNode
  }
) {
  return (
    <div className="grid content-start gap-6">
      <Window className="min-h-[236px]">{children}</Window>
      <div className="grid gap-2 px-1">
        <Icon icon={icon} size={18} className="text-fg-2" />
        <h3 className="m-0 text-[17px] font-medium tracking-[-0.02em] text-fg-1">{title}</h3>
        <p className="m-0 max-w-[44ch] text-[14.5px] leading-relaxed text-fg-3">{body}</p>
        <MoreLink href="/docs/quickstart" />
      </div>
    </div>
  )
}

export function Workloads() {
  return (
    <Section className="grid gap-14">
      <SectionTitle
        align="start"
        title="Built for real workloads"
        lede="Run many agents on one account. Each has its own key, budget and lifetime, and sends on its own lane so none waits on another."
      />
      <div className="grid gap-8 md:grid-cols-2">
        <Card
          icon={AgentIcon}
          title="Many agents, one account"
          body="Give each agent the access its job needs. Budgets can be separate or shared across agents."
        >
          <AgentsOverview />
        </Card>
        <Card
          icon={ActivityIcon}
          title="Usage you can read"
          body="See what every agent spent, against which limit, on which chain, straight from the chain."
        >
          <SpendChart />
        </Card>
      </div>
    </Section>
  )
}
