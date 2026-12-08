import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@namera-ai/ui/components/ui/collapsible"
import { Input } from "@namera-ai/ui/components/ui/input"
import { SegmentedControl, SegmentedControlItem } from "@namera-ai/ui/components/ui/segmented-control"
import { Slider } from "@namera-ai/ui/components/ui/slider"
import { Switch } from "@namera-ai/ui/components/ui/switch"
import { Textarea } from "@namera-ai/ui/components/ui/textarea"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ChevronDownIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { type ReactNode, useId } from "react"

/*
 * The small vocabulary every editor panel is built from: collapsible groups of labelled rows, each row one control
 * bound to one value. Rows are compact (13px labels, values on the right) so a long panel stays scannable.
 */

/** A collapsible group of rows, separated from the next by a hairline. */
export function Group(
  { title, defaultOpen = true, aside, children }: {
    readonly title: string
    readonly defaultOpen?: boolean
    /** A switch or count shown next to the title, outside the trigger. */
    readonly aside?: ReactNode
    readonly children: ReactNode
  }
) {
  return (
    <Collapsible defaultOpen={defaultOpen} className="border-t border-line-1 py-2 first:border-t-0">
      <div className="flex items-center gap-2">
        <CollapsibleTrigger className="-ml-2.5 flex-1 justify-between font-mono text-[11.5px] tracking-[0.06em] text-fg-2 uppercase">
          {title}
          <Icon icon={ChevronDownIcon} size={14} />
        </CollapsibleTrigger>
        {aside}
      </div>
      <CollapsiblePanel>
        <div className="grid gap-4 pt-2 pb-3">{children}</div>
      </CollapsiblePanel>
    </Collapsible>
  )
}

/** A label over a control, with an optional value or hint on the right. */
export function Row(
  { label, value, htmlFor, children }: {
    readonly label: string
    readonly value?: ReactNode
    readonly htmlFor?: string
    readonly children: ReactNode
  }
) {
  return (
    <div className="grid min-w-0 gap-2">
      <div className="flex items-baseline justify-between gap-3 text-[12.5px] leading-none">
        <label htmlFor={htmlFor} className="text-fg-3">{label}</label>
        {value !== undefined && <span className="font-mono text-[11.5px] text-fg-2 tabular-nums">{value}</span>}
      </div>
      {children}
    </div>
  )
}

export function Range(
  { label, value, min, max, step = 1, format, onChange }: {
    readonly label: string
    readonly value: number
    readonly min: number
    readonly max: number
    readonly step?: number
    readonly format?: (value: number) => string
    readonly onChange: (value: number) => void
  }
) {
  return (
    <Row label={label} value={format === undefined ? value : format(value)}>
      <Slider
        value={value}
        min={min}
        max={max}
        step={step}
        thumbLabels={[label]}
        onValueChange={(next) => onChange(typeof next === "number" ? next : next[0] ?? min)}
      />
    </Row>
  )
}

/** A label with a switch on the right. */
export function Toggle(
  { label, checked, onChange }: {
    readonly label: string
    readonly checked: boolean
    readonly onChange: (checked: boolean) => void
  }
) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-[12.5px] text-fg-3">
      {label}
      <Switch size="sm" checked={checked} onCheckedChange={onChange} />
    </label>
  )
}

/** A switch with no label, for a group's `aside`. */
export function GroupSwitch(
  { label, checked, onChange }: {
    readonly label: string
    readonly checked: boolean
    readonly onChange: (checked: boolean) => void
  }
) {
  return <Switch size="sm" aria-label={label} checked={checked} onCheckedChange={onChange} />
}

/** One of a few options as a segmented control, stretched to the panel. */
export function Choice<T extends string>(
  { label, value, options, onChange }: {
    readonly label: string
    readonly value: T
    readonly options: ReadonlyArray<readonly [T, string]>
    readonly onChange: (value: T) => void
  }
) {
  return (
    <Row label={label}>
      <SegmentedControl
        aria-label={label}
        size="sm"
        value={value}
        onValueChange={(next) => onChange(next as T)}
        className="flex w-full *:flex-1"
      >
        {options.map(([id, text]) => <SegmentedControlItem key={id} value={id}>{text}</SegmentedControlItem>)}
      </SegmentedControl>
    </Row>
  )
}

/** Many options as wrapping chips. */
export function Chips<T extends string>(
  { label, value, options, onChange }: {
    readonly label: string
    readonly value: T
    readonly options: ReadonlyArray<readonly [T, string]>
    readonly onChange: (value: T) => void
  }
) {
  return (
    <Row label={label}>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([id, text]) => (
          <button
            key={id}
            type="button"
            aria-pressed={value === id}
            onClick={() => onChange(id)}
            className={cn(
              "cursor-pointer rounded-full px-2.5 py-[5px] text-[12.5px] leading-none transition-colors focus-visible:focus-ring",
              value === id ? "bg-fg-1 text-ink-0" : "text-fg-2 shadow-hairline hover:text-fg-1"
            )}
          >
            {text}
          </button>
        ))}
      </div>
    </Row>
  )
}

export function Text(
  { label, value, placeholder, hint, multiline = false, mono = false, onChange }: {
    readonly label: string
    readonly value: string
    readonly placeholder?: string
    readonly hint?: string
    readonly multiline?: boolean
    readonly mono?: boolean
    readonly onChange: (value: string) => void
  }
) {
  const id = useId()
  const className = mono ? "font-mono text-[12.5px]" : undefined
  return (
    <Row label={label} htmlFor={id}>
      {multiline ?
        (
          <Textarea
            id={id}
            value={value}
            placeholder={placeholder}
            className={cn("min-h-16", className)}
            spellCheck={!mono}
            onChange={(event) => onChange(event.target.value)}
          />
        ) :
        (
          <Input
            id={id}
            size="sm"
            value={value}
            placeholder={placeholder}
            className={className}
            onChange={(event) => onChange(event.target.value)}
          />
        )}
      {hint !== undefined && <span className="text-[12px] leading-snug text-fg-4">{hint}</span>}
    </Row>
  )
}

/** Two short controls side by side. */
export function Pair({ children }: { readonly children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-4 gap-y-4">{children}</div>
}
