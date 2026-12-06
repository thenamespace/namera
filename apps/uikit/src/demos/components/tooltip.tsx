import { Button } from "@namera-ai/ui/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger
} from "@namera-ai/ui/components/ui/tooltip"
import { Icon } from "@namera-ai/ui/icons/icon"
import type { IconSvgElement } from "@namera-ai/ui/icons/icon"
import { CopyIcon, DeleteIcon, ExternalLinkIcon, SettingsIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A short label that names a control on hover or focus. Neighbours open at once." }

const ACTIONS: ReadonlyArray<readonly [string, IconSvgElement, string?]> = [
  ["Copy link", CopyIcon, "mod+c"],
  ["Open in new tab", ExternalLinkIcon],
  ["Settings", SettingsIcon, "mod+comma"],
  ["Delete", DeleteIcon]
]

export default function TooltipDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Grouped">
        <TooltipProvider>
          <div className="flex gap-1 rounded-[14px] bg-ink-1 p-1 shadow-[inset_0_0_0_1px_var(--line-2)]">
            {ACTIONS.map(([label, icon, shortcut]) => (
              <Tooltip key={label} {...(shortcut === undefined ? {} : { shortcut })}>
                <TooltipTrigger render={<Button variant="ghost" size="icon-sm" aria-label={label} />}>
                  <Icon icon={icon} />
                </TooltipTrigger>
                <TooltipContent>
                  {label}
                  {shortcut !== undefined && <TooltipShortcut />}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </TooltipProvider>
      </Preview>
    </div>
  )
}
