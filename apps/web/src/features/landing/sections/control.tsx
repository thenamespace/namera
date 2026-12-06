import { Tabs, TabsList, TabsPanel, TabsTab } from "@namera-ai/ui/components/ui/tabs"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ActivityIcon, AgentIcon, SpendIcon } from "@namera-ai/ui/icons/set"
import { Section, SectionTitle } from "../primitives.tsx"
import { AgentsDashboard } from "../ui/agents-dashboard.tsx"
import { StatusFeed } from "../ui/dev-cards.tsx"
import { Window } from "../ui/window.tsx"
import { SpendChart } from "../ui/workload-cards.tsx"

const tabs = [
  { value: "agents", label: "Agents", icon: AgentIcon },
  { value: "activity", label: "Activity", icon: ActivityIcon },
  { value: "limits", label: "Limits", icon: SpendIcon }
] as const

export function Control() {
  return (
    <Section className="grid gap-12">
      <SectionTitle
        tile="account"
        title="Everything in your control"
        lede="See every agent, what it spent and where it runs. Turn any of them off, on every chain, with one signature."
      />
      <Tabs defaultValue="agents" className="grid gap-6">
        <TabsList className="mx-auto">
          {tabs.map((tab) => (
            <TabsTab key={tab.value} value={tab.value}>
              <Icon icon={tab.icon} size={14} />
              {tab.label}
            </TabsTab>
          ))}
        </TabsList>
        <div className="mx-auto w-full max-w-4xl">
          <TabsPanel value="agents">
            <AgentsDashboard />
          </TabsPanel>
          <TabsPanel value="activity">
            <Window title="Activity" className="min-h-[300px]">
              <StatusFeed />
            </Window>
          </TabsPanel>
          <TabsPanel value="limits">
            <Window title="Limits" className="min-h-[300px]">
              <SpendChart />
            </Window>
          </TabsPanel>
        </div>
      </Tabs>
    </Section>
  )
}
