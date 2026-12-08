import { CalendarBody } from "@namera-ai/ui/components/ui/calendar"
import {
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerControl,
  DatePickerInput,
  DatePickerPreset,
  DatePickerPresets,
  DatePickerSeparator,
  DatePickerTrigger
} from "@namera-ai/ui/components/ui/date-picker"
import { Field, FieldDescription, FieldLabel } from "@namera-ai/ui/components/ui/field"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Type a date or pick one from a calendar. Ranges take a start and an end, with presets."
}

export default function DatePickerDemo() {
  return (
    <div className="grid gap-16">
      <Preview className="items-start">
        <Field className="w-64">
          <FieldLabel>Due date</FieldLabel>
          <DatePicker defaultValue="2026-12-31" today="2026-12-06" min="2026-12-06">
            <DatePickerControl>
              <DatePickerInput />
              <DatePickerClear aria-label="Clear date" />
              <DatePickerTrigger />
            </DatePickerControl>
            <DatePickerContent />
          </DatePicker>
          <FieldDescription>The invoice is sent on this day.</FieldDescription>
        </Field>
      </Preview>
      <Preview label="Range with presets" className="items-start">
        <Field className="w-80">
          <FieldLabel>Date range</FieldLabel>
          <DatePicker mode="range" today="2026-12-06" className="max-w-none">
            <DatePickerControl>
              <DatePickerInput aria-label="From" placeholder="From" />
              <DatePickerSeparator />
              <DatePickerInput end aria-label="To" placeholder="To" />
              <DatePickerTrigger />
            </DatePickerControl>
            <DatePickerContent>
              <CalendarBody />
              <DatePickerPresets>
                <DatePickerPreset value={["2026-11-30", "2026-12-06"]}>Last 7 days</DatePickerPreset>
                <DatePickerPreset value={["2026-11-07", "2026-12-06"]}>Last 30 days</DatePickerPreset>
                <DatePickerPreset value={["2026-12-01", "2026-12-31"]}>This month</DatePickerPreset>
              </DatePickerPresets>
            </DatePickerContent>
          </DatePicker>
        </Field>
      </Preview>
    </div>
  )
}
