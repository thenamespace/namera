import { Field, FieldDescription, FieldLabel } from "@namera-ai/ui/components/ui/field"
import { PasswordInput } from "@namera-ai/ui/components/ui/password-input"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A secret field with a show / hide toggle; tracked digits while hidden." }

export default function PasswordInputDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <Field className="w-80">
          <FieldLabel>Keystore passphrase</FieldLabel>
          <PasswordInput autoComplete="current-password" defaultValue="correct horse battery" />
          <FieldDescription>Unlocks the session keys stored on this device.</FieldDescription>
        </Field>
      </Preview>
      <Preview label="Sizes and states" className="grid justify-center">
        <div className="grid w-80 gap-3">
          <PasswordInput size="sm" placeholder="Small" aria-label="Small" />
          <PasswordInput placeholder="Medium" aria-label="Medium" />
          <PasswordInput size="lg" placeholder="Large" aria-label="Large" />
          <PasswordInput disabled defaultValue="locked" aria-label="Disabled" />
        </div>
      </Preview>
    </div>
  )
}
