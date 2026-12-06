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

export const meta = {
  description: "A number field with steppers, locale formatting and a label you can drag to scrub."
}

export default function NumberInputDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <Field className="w-64">
          <FieldLabel>Budget</FieldLabel>
          <NumberInput
            defaultValue={1200}
            min={0}
            max={10_000}
            step={50}
            format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          />
          <FieldDescription>Monthly budget for the marketing team.</FieldDescription>
        </Field>
      </Preview>
      <Preview label="Scrub the label">
        <NumberInputRoot defaultValue={2} min={1} max={20} className="w-48">
          <NumberInputScrubArea>
            <span className="font-sans text-[13px] font-medium text-fg-2">Guests</span>
          </NumberInputScrubArea>
          <NumberInputGroup>
            <NumberInputDecrement aria-label="Fewer guests" />
            <NumberInputControl />
            <NumberInputIncrement aria-label="More guests" />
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
