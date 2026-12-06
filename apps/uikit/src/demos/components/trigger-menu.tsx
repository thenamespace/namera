import {
  TriggerMenu,
  TriggerMenuContent,
  type TriggerMenuDataItem,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList
} from "@namera-ai/ui/components/ui/trigger-menu"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Suggestions at the caret: @ for agents, / for commands." }

const AGENTS = [
  { value: "research-agent", label: "research-agent" },
  { value: "dca-trader", label: "dca-trader" },
  { value: "support-refunds", label: "support-refunds" },
  { value: "arb-scout", label: "arb-scout" }
]
const COMMANDS = ["spend", "revoke", "pause", "describe"]

export default function TriggerMenuDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <div className="w-[min(440px,100%)]">
          <TriggerMenu triggers={[{ char: "@", items: AGENTS }, { char: "/", boundary: "start", items: COMMANDS }]}>
            <TriggerMenuInput aria-label="Ask Namera" placeholder="Type @ for an agent or / for a command…" />
            <TriggerMenuContent>
              <TriggerMenuEmpty>No match</TriggerMenuEmpty>
              <TriggerMenuList>
                {(state) =>
                  (state.items as Array<TriggerMenuDataItem>).map((item) => (
                    <TriggerMenuItem key={String(item.value)} value={item.value} label={item.label}>
                      {item.label}
                    </TriggerMenuItem>
                  ))}
              </TriggerMenuList>
            </TriggerMenuContent>
          </TriggerMenu>
        </div>
      </Preview>
    </div>
  )
}
