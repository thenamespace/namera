import { Field, FieldDescription, FieldLabel } from "@namera-ai/ui/components/ui/field"
import { Label } from "@namera-ai/ui/components/ui/label"
import { Switch } from "@namera-ai/ui/components/ui/switch"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "On / off with a spring thumb that stretches as you press. Deny tone for kill switches."
}

const settings = [
  { title: "Require a passkey", body: "Ask for Face ID before any session signs.", on: true },
  { title: "Allow swaps", body: "Uniswap and Aerodrome routers on Base.", on: false },
  { title: "Notify on limit", body: "Email when an agent reaches 80% of its limit.", on: true }
]

export default function SwitchDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <div className="grid w-[30rem] overflow-hidden rounded-[18px] bg-ink-1 shadow-hairline">
          {settings.map((setting) => (
            <Field
              key={setting.title}
              className="flex items-center gap-3.5 px-4 py-3.5 not-first:border-t-[0.75px] not-first:border-line-1"
            >
              <div className="grid flex-1 gap-1">
                <FieldLabel className="text-sm font-[450] text-fg-1">{setting.title}</FieldLabel>
                <FieldDescription>{setting.body}</FieldDescription>
              </div>
              <Switch defaultChecked={setting.on} />
            </Field>
          ))}
          <Field className="flex items-center gap-3.5 border-t-[0.75px] border-line-1 px-4 py-3.5">
            <div className="grid flex-1 gap-1">
              <FieldLabel className="text-sm font-[450] text-fg-1">Pause trader.agent</FieldLabel>
              <FieldDescription>Every open session stops signing at once.</FieldDescription>
            </div>
            <Switch tone="deny" />
          </Field>
        </div>
      </Preview>
      <Preview label="Sizes and states" className="gap-8">
        <Label>
          <Switch size="sm" defaultChecked />
          Small
        </Label>
        <Label>
          <Switch defaultChecked />
          Medium
        </Label>
        <Label>
          <Switch size="lg" defaultChecked />
          Large
        </Label>
        <Label>
          <Switch tone="deny" defaultChecked />
          Deny
        </Label>
        <Label>
          <Switch disabled defaultChecked />
          Disabled
        </Label>
        <Label>
          <Switch readOnly defaultChecked />
          Read only
        </Label>
      </Preview>
    </div>
  )
}
