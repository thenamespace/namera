import { Tabs, TabsList, TabsPanel, TabsTab } from "@namera-ai/ui/components/ui/tabs"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "One view at a time. The indicator slides on a spring to the selected tab." }

const count =
  "inline-grid h-[18px] min-w-[18px] place-items-center rounded-md bg-white/6 px-[5px] font-mono text-[11px] tabular-nums"

export default function TabsDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Pill">
        <Tabs defaultValue="sessions" className="w-[min(520px,100%)]">
          <TabsList aria-label="Account">
            <TabsTab value="sessions">
              Sessions <span className={count}>12</span>
            </TabsTab>
            <TabsTab value="policies">Policies</TabsTab>
            <TabsTab value="activity">Activity</TabsTab>
            <TabsTab value="owners" disabled>Owners</TabsTab>
          </TabsList>
          <TabsPanel value="sessions">12 sessions across Base and 3 testnets.</TabsPanel>
          <TabsPanel value="policies">Spend, function, rate and gas limits, deny by default.</TabsPanel>
          <TabsPanel value="activity">218 calls today, 3 denied.</TabsPanel>
        </Tabs>
      </Preview>
      <Preview label="Underline">
        <Tabs defaultValue="base" variant="underline" className="w-[min(520px,100%)]">
          <TabsList aria-label="Chain">
            <TabsTab value="base">Base</TabsTab>
            <TabsTab value="sepolia">Sepolia</TabsTab>
            <TabsTab value="base-sepolia">Base Sepolia</TabsTab>
            <TabsTab value="op-sepolia">OP Sepolia</TabsTab>
          </TabsList>
          <TabsPanel value="base">Kernel 3.3 at 0x7a3f…c91e.</TabsPanel>
          <TabsPanel value="sepolia">Not deployed yet.</TabsPanel>
          <TabsPanel value="base-sepolia">Kernel 3.3 at 0x7a3f…c91e.</TabsPanel>
          <TabsPanel value="op-sepolia">Deployed through EIP-7702.</TabsPanel>
        </Tabs>
      </Preview>
    </div>
  )
}
