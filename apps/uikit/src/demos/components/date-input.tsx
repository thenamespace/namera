import { DateInput } from "@namera-ai/ui/components/ui/date-input"
import { Field, FieldDescription, FieldError, FieldLabel } from "@namera-ai/ui/components/ui/field"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A date typed segment by segment, in the reader's own order." }

export default function DateInputDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <Field>
          <FieldLabel>Session starts</FieldLabel>
          <DateInput defaultValue="2026-12-08" />
          <FieldDescription>Grants activate at 00:00 UTC.</FieldDescription>
        </Field>
      </Preview>
      <Preview label="Empty · with time · invalid · disabled" className="items-start gap-8">
        <DateInput aria-label="Start" />
        <DateInput aria-label="Starts at" granularity="minute" defaultValue="2026-12-08T09:30" />
        <Field invalid>
          <DateInput aria-label="Expires" defaultValue="2026-11-30" min="2026-12-06" />
          <FieldError match>Expiry is in the past.</FieldError>
        </Field>
        <DateInput aria-label="Created" defaultValue="2026-12-01" disabled />
      </Preview>
      <Preview label="Sizes" className="gap-4">
        <DateInput aria-label="Small" size="sm" defaultValue="2026-12-08" />
        <DateInput aria-label="Medium" defaultValue="2026-12-08" />
        <DateInput aria-label="Large" size="lg" defaultValue="2026-12-08" />
      </Preview>
    </div>
  )
}
