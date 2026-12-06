import { Checkbox } from "@namera-ai/ui/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet
} from "@namera-ai/ui/components/ui/field"
import { Input } from "@namera-ai/ui/components/ui/input"
import { Switch } from "@namera-ai/ui/components/ui/switch"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Ties a control to its label, description and errors; field sets group them." }

export default function FieldDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <form className="grid w-80 gap-4" onSubmit={(event) => event.preventDefault()}>
          <Field name="agent">
            <FieldLabel>Agent address</FieldLabel>
            <Input required placeholder="0x…" pattern="0x[0-9a-fA-F]{40}" />
            <FieldDescription>Submit empty to see the error.</FieldDescription>
            <FieldError match="valueMissing">Enter the agent's address.</FieldError>
            <FieldError match="patternMismatch">Use a 0x address with 40 hex characters.</FieldError>
          </Field>
        </form>
      </Preview>
      <Preview label="Field set">
        <FieldSet className="w-96">
          <FieldLegend>Session safeguards</FieldLegend>
          <FieldDescription>Apply to every session this agent opens.</FieldDescription>
          <FieldGroup>
            <Field>
              <Switch defaultChecked />
              <FieldLabel>Require a passkey</FieldLabel>
              <FieldDescription>Ask for Face ID or a security key before signing.</FieldDescription>
            </Field>
            <Field>
              <Checkbox />
              <FieldLabel>Pause on policy violation</FieldLabel>
              <FieldDescription>Stop the session the first time a policy denies a call.</FieldDescription>
            </Field>
          </FieldGroup>
        </FieldSet>
      </Preview>
      <Preview label="Invalid and disabled" className="items-start gap-8">
        <Field invalid className="w-64">
          <FieldLabel>Daily limit</FieldLabel>
          <Input defaultValue="25000" />
          <FieldError match>A session can spend at most 10,000 USDC a day.</FieldError>
        </Field>
        <Field disabled className="w-64">
          <FieldLabel>Owner</FieldLabel>
          <Input defaultValue="0x19bd…04a2" />
          <FieldDescription>Set when the account was created.</FieldDescription>
        </Field>
      </Preview>
    </div>
  )
}
