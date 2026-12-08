import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarSeparator
} from "@namera-ai/ui/components/ui/toolbar"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CopyIcon, DeleteIcon, FilterIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A floating bar with one tab stop. Arrow keys move along it." }

export default function ToolbarDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Selection">
        <Toolbar aria-label="3 files selected">
          <span className="px-2.5 font-sans text-[13px] font-medium text-fg-1 tabular-nums">3 selected</span>
          <ToolbarSeparator />
          <ToolbarGroup aria-label="Actions">
            <ToolbarButton aria-label="Copy links">
              <Icon icon={CopyIcon} />
            </ToolbarButton>
            <ToolbarButton>Move</ToolbarButton>
            <ToolbarButton tone="danger">
              <Icon icon={DeleteIcon} />Delete
            </ToolbarButton>
          </ToolbarGroup>
          <ToolbarSeparator />
          <ToolbarButton tone="primary">Share</ToolbarButton>
        </Toolbar>
      </Preview>
      <Preview label="Filter">
        <Toolbar aria-label="Orders">
          <ToolbarInput aria-label="Search orders" placeholder="Search orders…" />
          <ToolbarButton>
            <Icon icon={FilterIcon} />Unpaid only
          </ToolbarButton>
          <ToolbarButton disabled>Export</ToolbarButton>
        </Toolbar>
      </Preview>
    </div>
  )
}
