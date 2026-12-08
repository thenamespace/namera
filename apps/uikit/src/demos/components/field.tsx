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

export const meta = {
  description: "Ties a control to its label, description and errors. Field sets group related fields."
}

export default function FieldDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <form className="grid w-80 gap-4" onSubmit={(event) => event.preventDefault()}>
          <Field name="email">
            <FieldLabel>Email</FieldLabel>
            <Input required type="email" placeholder="you@example.com" />
            <FieldDescription>Submit empty to see the error.</FieldDescription>
            <FieldError match="valueMissing">Enter your email.</FieldError>
            <FieldError match="typeMismatch">Enter a valid email address.</FieldError>
          </Field>
        </form>
      </Preview>
      <Preview label="Field set">
        <FieldSet className="w-96">
          <FieldLegend>Notifications</FieldLegend>
          <FieldDescription>Choose how we contact you.</FieldDescription>
          <FieldGroup>
            <Field>
              <Switch defaultChecked />
              <FieldLabel>Email notifications</FieldLabel>
              <FieldDescription>Get an email when someone mentions you.</FieldDescription>
            </Field>
            <Field>
              <Checkbox />
              <FieldLabel>Weekly digest</FieldLabel>
              <FieldDescription>A summary of activity every Monday.</FieldDescription>
            </Field>
          </FieldGroup>
        </FieldSet>
      </Preview>
      <Preview label="Invalid and disabled" className="items-start gap-8">
        <Field invalid className="w-64">
          <FieldLabel>Username</FieldLabel>
          <Input defaultValue="olivia" />
          <FieldError match>That username is taken.</FieldError>
        </Field>
        <Field disabled className="w-64">
          <FieldLabel>Workspace ID</FieldLabel>
          <Input defaultValue="ws_3k9d2f" />
          <FieldDescription>Set when the workspace was created.</FieldDescription>
        </Field>
      </Preview>
    </div>
  )
}
