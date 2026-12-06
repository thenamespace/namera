import { Label } from "@namera-ai/ui/components/ui/label"
import { Radio, RadioGroup } from "@namera-ai/ui/components/ui/radio"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "One choice from a list. The dot springs in; arrow keys move the choice." }

const scopes = [
  { value: "read", title: "Read only", body: "Balances and history. Can't sign.", code: "Policy.none()" },
  { value: "spend", title: "Spend up to a limit", body: "USDC transfers under a daily cap.", code: "Policy.spend()" },
  { value: "full", title: "Full access", body: "Any call the account can make.", code: "Policy.sudo()" }
]

export default function RadioDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <RadioGroup
          aria-label="Grant scope"
          defaultValue="spend"
          className="w-[30rem] gap-0 overflow-hidden rounded-[18px] bg-ink-1 shadow-hairline"
        >
          {scopes.map((scope) => (
            <Label
              key={scope.value}
              className="flex items-center gap-3.5 px-4 py-3.5 not-first:border-t-[0.75px] not-first:border-line-1 has-data-checked:bg-linear-to-r has-data-checked:from-white/4 has-data-checked:to-transparent"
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
        <RadioGroup aria-label="Expiry" defaultValue="7d">
          {["1 day", "7 days", "30 days"].map((label, index) => (
            <Label key={label}>
              <Radio value={["1d", "7d", "30d"][index]!} />
              {label}
            </Label>
          ))}
        </RadioGroup>
        <RadioGroup aria-label="Disabled expiry" defaultValue="7d" disabled>
          <Label>
            <Radio value="1d" />
            1 day
          </Label>
          <Label>
            <Radio value="7d" />
            7 days
          </Label>
        </RadioGroup>
      </Preview>
    </div>
  )
}
