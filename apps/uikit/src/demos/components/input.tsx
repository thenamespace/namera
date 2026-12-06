import { Field, FieldDescription, FieldError, FieldLabel } from "@namera-ai/ui/components/ui/field"
import { Input, InputAddon, InputClear, InputGroup } from "@namera-ai/ui/components/ui/input"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CloseIcon, SearchIcon, WalletIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A text box with a hairline edge, a soft blue focus ring and room for adornments." }

export default function InputDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <Field className="w-80">
          <FieldLabel>Agent signer</FieldLabel>
          <Input
            placeholder="0x…"
            defaultValue="0x7a3f9e21b04c5d8a6f13e0b2c4d7a8e9f10bc91e"
            className="font-mono text-[13px] tracking-normal"
            leading={<Icon icon={WalletIcon} />}
          />
          <FieldDescription>The key that signs for trader.agent.</FieldDescription>
        </Field>
      </Preview>
      <Preview label="Adornments" className="grid justify-center">
        <div className="grid w-80 gap-3">
          <InputGroup>
            <InputAddon>
              <Icon icon={SearchIcon} />
            </InputAddon>
            <Input placeholder="Search grants" />
            <InputClear aria-label="Clear search">
              <Icon icon={CloseIcon} />
            </InputClear>
          </InputGroup>
          <Input defaultValue="250" leading="$" trailing="USDC / day" inputMode="decimal" />
          <Input defaultValue="trader" trailing=".agent.eth" />
        </div>
      </Preview>
      <Preview label="States" className="grid justify-center">
        <div className="grid w-80 gap-3">
          <Input placeholder="Default" />
          <Input defaultValue="Read only: Base · 8453" readOnly />
          <Input placeholder="Disabled" disabled />
          <Field invalid>
            <Input defaultValue="0x7a3f…c91" />
            <FieldError match>That address is 12 characters short.</FieldError>
          </Field>
        </div>
      </Preview>
      <Preview label="Sizes" className="grid justify-center">
        <div className="grid w-80 gap-3">
          <Input size="sm" placeholder="Small" />
          <Input placeholder="Medium" />
          <Input size="lg" placeholder="Large" />
        </div>
      </Preview>
    </div>
  )
}
