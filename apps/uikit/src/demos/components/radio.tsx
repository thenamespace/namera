import { Label } from "@namera-ai/ui/components/ui/label"
import { Radio, RadioGroup } from "@namera-ai/ui/components/ui/radio"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "One choice from a list. Arrow keys move the choice." }

const scopes = [
  { value: "free", title: "Free", body: "For personal projects.", code: "$0 / mo" },
  { value: "pro", title: "Pro", body: "For small teams that ship often.", code: "$20 / mo" },
  { value: "enterprise", title: "Enterprise", body: "SSO, audit logs and support.", code: "Custom" }
]

export default function RadioDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <RadioGroup
          aria-label="Plan"
          defaultValue="pro"
          className="w-[30rem] gap-0 overflow-hidden rounded-[18px] bg-ink-1 shadow-hairline"
        >
          {scopes.map((scope) => (
            <Label
              key={scope.value}
              className="flex items-center gap-3.5 px-4 py-3.5 not-first:border-t-[1px] not-first:border-line-1 has-data-checked:bg-ink-2"
            >
              <Radio value={scope.value} />
              <span className="grid flex-1 gap-1">
                <span className="text-sm font-[450] text-fg-1">{scope.title}</span>
                <span className="text-[12.5px] font-normal text-fg-3">{scope.body}</span>
              </span>
              <code className="font-mono text-[11.5px] text-fg-4">{scope.code}</code>
            </Label>
          ))}
        </RadioGroup>
      </Preview>
      <Preview label="States" className="gap-10">
        <RadioGroup aria-label="Notifications" defaultValue="7d">
          {["All messages", "Mentions only", "Nothing"].map((label, index) => (
            <Label key={label}>
              <Radio value={["1d", "7d", "30d"][index]!} />
              {label}
            </Label>
          ))}
        </RadioGroup>
        <RadioGroup aria-label="Disabled notifications" defaultValue="7d" disabled>
          <Label>
            <Radio value="1d" />
            All messages
          </Label>
          <Label>
            <Radio value="7d" />
            Mentions only
          </Label>
        </RadioGroup>
      </Preview>
    </div>
  )
}
