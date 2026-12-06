import { Checkbox } from "@namera-ai/ui/components/ui/checkbox"
import { Input } from "@namera-ai/ui/components/ui/input"
import { Label } from "@namera-ai/ui/components/ui/label"
import { Switch } from "@namera-ai/ui/components/ui/switch"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Names any control by htmlFor or by wrapping it; a press on it reaches the control."
}

export default function LabelDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <div className="grid w-72 gap-2">
          <Label htmlFor="label-agent">Agent name</Label>
          <Input id="label-agent" placeholder="trader.agent" />
        </div>
      </Preview>
      <Preview label="Wrapping a control" className="flex-col items-start">
        <Label>
          <Checkbox defaultChecked />
          Require a passkey for new sessions
        </Label>
        <Label>
          <Switch />
          Notify me when an agent hits its limit
        </Label>
        <Label>
          <Checkbox disabled />
          Allow contract deployment (owner only)
        </Label>
      </Preview>
    </div>
  )
}
