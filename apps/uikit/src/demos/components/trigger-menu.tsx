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

export const meta = { description: "Suggestions at the caret: @ to mention someone, / for commands." }

const PEOPLE = [
  { value: "olivia", label: "Olivia Martin" },
  { value: "jackson", label: "Jackson Lee" },
  { value: "isabella", label: "Isabella Nguyen" },
  { value: "william", label: "William Kim" }
]
const COMMANDS = ["giphy", "remind", "status", "poll"]

export default function TriggerMenuDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <div className="w-[min(440px,100%)]">
          <TriggerMenu triggers={[{ char: "@", items: PEOPLE }, { char: "/", boundary: "start", items: COMMANDS }]}>
            <TriggerMenuInput aria-label="Message" placeholder="Type @ to mention someone or / for a command…" />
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
