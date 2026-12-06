import { Field, FieldDescription, FieldLabel } from "@namera-ai/ui/components/ui/field"
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputRoot,
  NumberInputScrubArea
} from "@namera-ai/ui/components/ui/number-input"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Numbers with steppers, locale formatting and a scrubbable label." }

export default function NumberInputDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <Field className="w-64">
          <FieldLabel>Daily limit</FieldLabel>
          <NumberInput
            defaultValue={250}
            min={0}
            max={10_000}
            step={50}
            format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          />
          <FieldDescription>Spent in USDC across every chain.</FieldDescription>
        </Field>
      </Preview>
      <Preview label="Scrub the label">
        <NumberInputRoot defaultValue={7} min={1} max={90} className="w-48">
          <NumberInputScrubArea>
            <span className="font-sans text-[13px] font-medium text-fg-2">Expires after (days)</span>
          </NumberInputScrubArea>
          <NumberInputGroup>
            <NumberInputDecrement aria-label="Fewer days" />
            <NumberInputControl />
            <NumberInputIncrement aria-label="More days" />
          </NumberInputGroup>
        </NumberInputRoot>
      </Preview>
      <Preview label="Sizes and states" className="items-start gap-4">
        <NumberInput size="sm" defaultValue={3} aria-label="Small" />
        <NumberInput defaultValue={3} aria-label="Medium" />
        <NumberInput size="lg" defaultValue={3} aria-label="Large" />
        <NumberInput defaultValue={0} min={0} aria-label="At minimum" />
        <NumberInput disabled defaultValue={12} aria-label="Disabled" />
      </Preview>
    </div>
  )
}
