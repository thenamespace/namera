import { Tabs, TabsList, TabsPanel, TabsTab } from "@namera-ai/ui/components/ui/tabs"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Show one panel at a time. The indicator slides to the selected tab." }

const count =
  "inline-grid h-[18px] min-w-[18px] place-items-center rounded-md bg-ink-4 px-[5px] font-mono text-[11px] tabular-nums"

export default function TabsDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Pill">
        <Tabs defaultValue="overview" className="w-[min(520px,100%)]">
          <TabsList aria-label="Dashboard">
            <TabsTab value="overview">
              Overview <span className={count}>12</span>
            </TabsTab>
            <TabsTab value="analytics">Analytics</TabsTab>
            <TabsTab value="reports">Reports</TabsTab>
            <TabsTab value="notifications" disabled>Notifications</TabsTab>
          </TabsList>
          <TabsPanel value="overview">12 new messages since your last visit.</TabsPanel>
          <TabsPanel value="analytics">Page views are up 20% on last month.</TabsPanel>
          <TabsPanel value="reports">3 reports are ready to download.</TabsPanel>
        </Tabs>
      </Preview>
      <Preview label="Underline">
        <Tabs defaultValue="account" variant="underline" className="w-[min(520px,100%)]">
          <TabsList aria-label="Settings">
            <TabsTab value="account">Account</TabsTab>
            <TabsTab value="password">Password</TabsTab>
            <TabsTab value="billing">Billing</TabsTab>
            <TabsTab value="team">Team</TabsTab>
          </TabsList>
          <TabsPanel value="account">Make changes to your account here.</TabsPanel>
          <TabsPanel value="password">Change your password here.</TabsPanel>
          <TabsPanel value="billing">Manage your plan and payment methods.</TabsPanel>
          <TabsPanel value="team">Invite people and manage their roles.</TabsPanel>
        </Tabs>
      </Preview>
    </div>
  )
}
