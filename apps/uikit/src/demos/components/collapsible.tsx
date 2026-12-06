import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@namera-ai/ui/components/ui/collapsible"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ChevronDownIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Shows and hides one panel, like a call's raw calldata." }

export default function CollapsibleDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <Collapsible className="grid w-[min(460px,100%)] gap-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[13px] text-fg-1">transfer 12.50 USDC</span>
            <CollapsibleTrigger>
              Calldata<Icon icon={ChevronDownIcon} />
            </CollapsibleTrigger>
          </div>
          <CollapsiblePanel>
            <code className="block rounded-[10px] bg-black/45 px-3 py-2.5 font-mono text-[11.5px] break-all text-[#b9c4d0] shadow-hairline">
              0xa9059cbb00000000000000000000000091c4a7e2f0b7e0000000000000000000000000000000000000000000000000000000000bebc20
            </code>
          </CollapsiblePanel>
        </Collapsible>
      </Preview>
    </div>
  )
}
