import { Resizable, ResizableHandle, ResizablePanel } from "@namera-ai/ui/components/ui/resizable"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Panes you size by dragging the divider or with arrow keys. Panes can collapse."
}

const pane = "grid h-full content-start gap-2 p-5"
const title = "m-0 text-sm font-medium text-fg-1"
const sub = "font-mono text-xs text-fg-3"

export default function ResizableDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Sidebar · editor · terminal">
        <Resizable className="h-[360px]">
          <ResizablePanel defaultSize={30} minSize={18} collapsible collapsedSize={0}>
            <div className={pane}>
              <h3 className={title}>Files</h3>
              {["index.html", "styles.css", "app.ts", "README.md"].map((file) => (
                <span key={file} className="text-[13px] text-fg-2">{file}</span>
              ))}
            </div>
          </ResizablePanel>
          <ResizableHandle aria-label="Resize sidebar" />
          <ResizablePanel defaultSize={70} minSize={40}>
            <Resizable orientation="vertical">
              <ResizablePanel defaultSize={60} minSize={30}>
                <div className={pane}>
                  <h3 className={title}>app.ts</h3>
                  <span className={sub}>42 lines · TypeScript</span>
                </div>
              </ResizablePanel>
              <ResizableHandle aria-label="Resize editor" />
              <ResizablePanel defaultSize={40} minSize={20}>
                <div className={pane}>
                  <h3 className={title}>Terminal</h3>
                  <span className={sub}>$ npm run dev · ready in 312 ms</span>
                </div>
              </ResizablePanel>
            </Resizable>
          </ResizablePanel>
        </Resizable>
      </Preview>
    </div>
  )
}
