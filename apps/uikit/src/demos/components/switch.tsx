import { Field, FieldDescription, FieldLabel } from "@namera-ai/ui/components/ui/field"
import { Label } from "@namera-ai/ui/components/ui/label"
import { Switch } from "@namera-ai/ui/components/ui/switch"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Turn a setting on or off. A red tone marks destructive toggles."
}

const settings = [
  { title: "Marketing emails", body: "Receive emails about new products and features.", on: true },
  { title: "Security emails", body: "Receive emails about your account activity.", on: false },
  { title: "Push notifications", body: "Get notified on your devices when someone mentions you.", on: true }
]

export default function SwitchDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <div className="grid w-[30rem] overflow-hidden rounded-[18px] bg-ink-1 shadow-hairline">
          {settings.map((setting) => (
            <Field
              key={setting.title}
              className="flex items-center gap-3.5 px-4 py-3.5 not-first:border-t not-first:border-line-1"
            >
              <div className="grid flex-1 gap-1">
                <FieldLabel className="text-sm font-[450] text-fg-1">{setting.title}</FieldLabel>
                <FieldDescription>{setting.body}</FieldDescription>
              </div>
              <Switch defaultChecked={setting.on} />
            </Field>
          ))}
          <Field className="flex items-center gap-3.5 border-t border-line-1 px-4 py-3.5">
            <div className="grid flex-1 gap-1">
              <FieldLabel className="text-sm font-[450] text-fg-1">Maintenance mode</FieldLabel>
              <FieldDescription>Takes the site offline for every visitor.</FieldDescription>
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
          Destructive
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
