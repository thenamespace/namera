import { Resizable, ResizableHandle, ResizablePanel } from "@namera-ai/ui/components/ui/resizable"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Panes people size by dragging the hairline or with arrow keys. Collapses and remembers."
}

const pane = "grid h-full content-start gap-2 p-5"
const title = "m-0 text-sm font-medium text-fg-1"
const sub = "font-mono text-xs text-fg-3"

export default function ResizableDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Sessions · policy · activity" className="block p-6">
        <Resizable className="h-[360px]">
          <ResizablePanel defaultSize={30} minSize={18} collapsible collapsedSize={0}>
            <div className={pane}>
              <h3 className={title}>Sessions</h3>
              {["research-agent", "trader", "payroll", "checkout-bot"].map((agent) => (
                <span key={agent} className="text-[13px] text-fg-2">{agent}</span>
              ))}
            </div>
          </ResizablePanel>
          <ResizableHandle aria-label="Resize sessions" />
          <ResizablePanel defaultSize={70} minSize={40}>
            <Resizable orientation="vertical">
              <ResizablePanel defaultSize={60} minSize={30}>
                <div className={pane}>
                  <h3 className={title}>Policy.spend</h3>
                  <span className={sub}>50 USDC / day · Base</span>
                </div>
              </ResizablePanel>
              <ResizableHandle aria-label="Resize policy" />
              <ResizablePanel defaultSize={40} minSize={20}>
                <div className={pane}>
                  <h3 className={title}>Activity</h3>
                  <span className={sub}>transfer(0x52c9…, 18.75) · allowed</span>
                </div>
              </ResizablePanel>
            </Resizable>
          </ResizablePanel>
        </Resizable>
      </Preview>
    </div>
  )
}
