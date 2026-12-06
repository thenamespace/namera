import { Field, FieldDescription, FieldError, FieldLabel } from "@namera-ai/ui/components/ui/field"
import {
  ListItemMeta,
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from "@namera-ai/ui/components/ui/select"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Choose one value from a list that opens from its trigger." }

const timezones = [
  { value: "utc", label: "Coordinated Universal Time", offset: "UTC" },
  { value: "est", label: "Eastern Standard Time", offset: "UTC−5" },
  { value: "cst", label: "Central Standard Time", offset: "UTC−6" },
  { value: "pst", label: "Pacific Standard Time", offset: "UTC−8" },
  { value: "cet", label: "Central European Time", offset: "UTC+1" },
  { value: "ist", label: "India Standard Time", offset: "UTC+5:30" }
]

function TimezoneSelect(
  { size, defaultValue, disabled, label = "Timezone" }: {
    readonly size?: "sm" | "md" | "lg"
    readonly defaultValue?: string
    readonly disabled?: boolean
    readonly label?: string
  }
) {
  return (
    <Select
      items={timezones}
      placeholder="Select a timezone"
      {...(defaultValue === undefined ? {} : { defaultValue })}
      {...(disabled === undefined ? {} : { disabled })}
    >
      <SelectTrigger aria-label={label} {...(size === undefined ? {} : { size })}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectGroupLabel>Universal</SelectGroupLabel>
          <SelectItem value="utc">
            Coordinated Universal Time<ListItemMeta>UTC</ListItemMeta>
          </SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectGroupLabel>Regional</SelectGroupLabel>
          {timezones.slice(1).map((zone) => (
            <SelectItem key={zone.value} value={zone.value}>
              {zone.label}
              <ListItemMeta>{zone.offset}</ListItemMeta>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

export default function SelectDemo() {
  return (
    <div className="grid gap-16">
      <Preview className="items-start">
        <Field className="w-72">
          <FieldLabel>Timezone</FieldLabel>
          <TimezoneSelect defaultValue="utc" />
          <FieldDescription>Used for dates in emails and reports.</FieldDescription>
        </Field>
      </Preview>
      <Preview label="States" className="items-start gap-6">
        <div className="w-56">
          <TimezoneSelect />
        </div>
        <div className="w-56">
          <TimezoneSelect defaultValue="est" disabled />
        </div>
        <Field invalid className="w-56">
          <TimezoneSelect />
          <FieldError match>Please select a timezone.</FieldError>
        </Field>
      </Preview>
      <Preview label="Sizes" className="grid justify-items-start">
        <div className="grid w-60 gap-3">
          <TimezoneSelect size="sm" defaultValue="pst" label="Small" />
          <TimezoneSelect defaultValue="utc" label="Medium" />
          <TimezoneSelect size="lg" defaultValue="cet" label="Large" />
        </div>
      </Preview>
    </div>
  )
}
