import { Checkbox } from "@namera-ai/ui/components/ui/checkbox"
import { Input } from "@namera-ai/ui/components/ui/input"
import { Label } from "@namera-ai/ui/components/ui/label"
import { Switch } from "@namera-ai/ui/components/ui/switch"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Names a form control, by htmlFor or by wrapping it. Clicking the label reaches the control."
}

export default function LabelDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <div className="grid w-72 gap-2">
          <Label htmlFor="label-name">Full name</Label>
          <Input id="label-name" placeholder="Olivia Martin" />
        </div>
      </Preview>
      <Preview label="Wrapping a control" className="flex-col items-start items-start">
        <Label>
          <Checkbox defaultChecked />
          Accept terms and conditions
        </Label>
        <Label>
          <Switch />
          Email me about product updates
        </Label>
        <Label>
          <Checkbox disabled />
          Enable beta features (admins only)
        </Label>
      </Preview>
    </div>
  )
}
