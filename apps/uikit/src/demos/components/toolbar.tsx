import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarSeparator
} from "@namera-ai/ui/components/ui/toolbar"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CopyIcon, FilterIcon, RevokeIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A floating glass bar with one tab stop. Arrow keys move along it." }

export default function ToolbarDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Selection">
        <Toolbar aria-label="3 sessions selected">
          <span className="px-2.5 font-sans text-[13px] font-medium text-fg-1 tabular-nums">3 selected</span>
          <ToolbarSeparator />
          <ToolbarGroup aria-label="Actions">
            <ToolbarButton aria-label="Copy tokens">
              <Icon icon={CopyIcon} />
            </ToolbarButton>
            <ToolbarButton>Pause</ToolbarButton>
            <ToolbarButton tone="danger">
              <Icon icon={RevokeIcon} />Revoke
            </ToolbarButton>
          </ToolbarGroup>
          <ToolbarSeparator />
          <ToolbarButton tone="primary">Edit policies</ToolbarButton>
        </Toolbar>
      </Preview>
      <Preview label="Filter">
        <Toolbar aria-label="Activity">
          <ToolbarInput aria-label="Search calls" placeholder="Search calls…" />
          <ToolbarButton>
            <Icon icon={FilterIcon} />Denied only
          </ToolbarButton>
          <ToolbarButton disabled>Export</ToolbarButton>
        </Toolbar>
      </Preview>
    </div>
  )
}
