import { Field, FieldDescription, FieldError, FieldLabel } from "@namera-ai/ui/components/ui/field"
import { Input, InputAddon, InputClear, InputGroup } from "@namera-ai/ui/components/ui/input"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CloseIcon, MailIcon, SearchIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A text box for a single line of input, with room for icons and text beside it." }

export default function InputDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <Field className="w-80">
          <FieldLabel>Email</FieldLabel>
          <Input type="email" placeholder="you@example.com" leading={<Icon icon={MailIcon} />} />
          <FieldDescription>We'll never share your email with anyone.</FieldDescription>
        </Field>
      </Preview>
      <Preview label="Adornments" className="grid justify-items-start">
        <div className="grid w-80 gap-3">
          <InputGroup>
            <InputAddon>
              <Icon icon={SearchIcon} />
            </InputAddon>
            <Input placeholder="Search" />
            <InputClear aria-label="Clear search">
              <Icon icon={CloseIcon} />
            </InputClear>
          </InputGroup>
          <Input defaultValue="49.00" leading="$" trailing="USD" inputMode="decimal" />
          <Input defaultValue="acme" leading="https://" trailing=".com" />
        </div>
      </Preview>
      <Preview label="States" className="grid justify-items-start">
        <div className="grid w-80 gap-3">
          <Input placeholder="Default" />
          <Input defaultValue="Read only" readOnly />
          <Input placeholder="Disabled" disabled />
          <Field invalid>
            <Input defaultValue="olivia@example" />
            <FieldError match>Enter a valid email address.</FieldError>
          </Field>
        </div>
      </Preview>
      <Preview label="Sizes" className="grid justify-items-start">
        <div className="grid w-80 gap-3">
          <Input size="sm" placeholder="Small" />
          <Input placeholder="Medium" />
          <Input size="lg" placeholder="Large" />
        </div>
      </Preview>
    </div>
  )
}
