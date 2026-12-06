import { Field, FieldDescription, FieldLabel } from "@namera-ai/ui/components/ui/field"
import { TimeInput } from "@namera-ai/ui/components/ui/time-input"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A time typed segment by segment, on a 12 or 24 hour clock." }

export default function TimeInputDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <div className="grid gap-2">
          <div className="flex items-end gap-3">
            <Field>
              <FieldLabel>Active from</FieldLabel>
              <TimeInput defaultValue="09:00" hourCycle={24} />
            </Field>
            <span aria-hidden="true" className="mb-[19px] h-[0.75px] w-4 bg-line-3" />
            <Field>
              <FieldLabel>Until</FieldLabel>
              <TimeInput defaultValue="17:30" hourCycle={24} />
            </Field>
          </div>
          <FieldDescription>Outside this window, trader.agent's session key is denied.</FieldDescription>
        </div>
      </Preview>
      <Preview label="12 hour · seconds · disabled" className="gap-6">
        <TimeInput aria-label="Reminder" defaultValue="17:30" hourCycle={12} />
        <TimeInput aria-label="Block time" granularity="second" defaultValue="14:05:12" hourCycle={24} />
        <TimeInput aria-label="Cutoff" defaultValue="23:59" disabled />
      </Preview>
    </div>
  )
}
