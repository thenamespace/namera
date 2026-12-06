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
import { CopyIcon, ExternalLinkIcon, RevokeIcon, SettingsIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Small dark glass that names a control. Neighbours open at once." }

const ACTIONS: ReadonlyArray<readonly [string, IconSvgElement, string?]> = [
  ["Copy token", CopyIcon, "mod+c"],
  ["View on explorer", ExternalLinkIcon],
  ["Settings", SettingsIcon, "mod+comma"],
  ["Revoke", RevokeIcon]
]

export default function TooltipDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Grouped">
        <TooltipProvider>
          <div className="flex gap-1 rounded-[14px] bg-white/2.5 p-1 shadow-[inset_0_0_0_0.75px_var(--line-2)]">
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
