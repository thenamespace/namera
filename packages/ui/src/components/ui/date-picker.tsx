import { Calendar03Icon, Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  DatePicker as UIDatePicker,
  DatePickerClear as UIDatePickerClear,
  DatePickerContent as UIDatePickerContent,
  DatePickerHint as UIDatePickerHint,
  DatePickerInput as UIDatePickerInput,
  DatePickerPreset as UIDatePickerPreset,
  DatePickerTrigger as UIDatePickerTrigger
} from "@ui-sdk/react/date-picker"
import { type ComponentProps, createContext, type ReactNode, useContext, useMemo, useState } from "react"
import { cn } from "../../lib/cn.ts"
import { CalendarBody } from "./calendar.tsx"
import { inputBoxVariants, type InputSize } from "./input.tsx"
import { popupContentClass } from "./select.tsx"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

// The popup anchors to the whole box (inputs and buttons), not just the input it opened from.
const AnchorContext = createContext<{
  readonly anchor: HTMLElement | null
  readonly setAnchor: (element: HTMLElement | null) => void
}>({ anchor: null, setAnchor: () => {} })

/**
 * A date field with a calendar popup, on ui-sdk's Date Picker. Type a date or pick one; `mode="range"` takes a start
 * and an end input. Compose a DatePickerControl and a DatePickerContent inside.
 */
export function DatePicker({ className, ...props }: Styled<ComponentProps<typeof UIDatePicker>>) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const context = useMemo(() => ({ anchor, setAnchor }), [anchor])
  return (
    <AnchorContext value={context}>
      <UIDatePicker {...props} className={cn("grid w-full max-w-64 gap-2", className)} />
    </AnchorContext>
  )
}

export interface DatePickerControlProps extends ComponentProps<"div"> {
  readonly size?: InputSize
}

/** The input box: the date input (or both ends of a range), clear, and the calendar trigger. */
export function DatePickerControl({ className, size = "md", ...props }: DatePickerControlProps) {
  const { setAnchor } = useContext(AnchorContext)
  return (
    <div
      ref={setAnchor}
      data-slot="date-picker-control"
      data-size={size}
      {...props}
      className={cn(
        inputBoxVariants({ size, focus: "within" }),
        "flex items-center gap-1.5 pe-1 text-fg-3",
        "has-data-open:[--edge:inset_0_0_0_1px_rgb(150_200_255/0.62)] has-data-open:[--ring:0_0_0_0_transparent]",
        "has-data-invalid:[--edge:inset_0_0_0_1px_rgb(255_97_102/0.62)]",
        className
      )}
    />
  )
}

export function DatePickerInput({ className, ...props }: Styled<ComponentProps<typeof UIDatePickerInput>>) {
  return (
    <UIDatePickerInput
      {...props}
      className={cn(
        "h-full w-full min-w-0 flex-1 border-0 bg-transparent p-0 text-fg-1 tabular-nums outline-none placeholder:text-fg-4",
        "focus-visible:outline-none disabled:text-fg-4",
        className
      )}
    />
  )
}

/** The dash between the start and end inputs of a range. */
export function DatePickerSeparator({ className, ...props }: ComponentProps<"span">) {
  return <span aria-hidden="true" {...props} className={cn("shrink-0 text-fg-4", className)}>–</span>
}

const boxButtonClass = cn(
  "inline-grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent p-0 text-fg-3",
  "transition-[color,background-color,scale] duration-(--duration-fast) ease-spring [&_svg]:size-[15px]",
  "hover:bg-white/6 hover:text-fg-1 active:scale-90 focus-visible:shadow-[0_0_0_2px_var(--active)] focus-visible:outline-none"
)

/** Opens the calendar. Renders a calendar icon unless given children. */
export function DatePickerTrigger(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UIDatePickerTrigger>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UIDatePickerTrigger
      {...props}
      className={cn(boxButtonClass, "data-open:bg-white/6 data-open:text-fg-1", className)}
    >
      {children ?? <HugeiconsIcon icon={Calendar03Icon} aria-hidden="true" />}
    </UIDatePickerTrigger>
  )
}

/** Clears the date. Renders an × unless given children; label it. */
export function DatePickerClear(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UIDatePickerClear>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UIDatePickerClear
      {...props}
      className={cn(
        boxButtonClass,
        "size-6 rounded-[7px] [&_svg]:size-[13px] data-empty:pointer-events-none data-empty:scale-70 data-empty:opacity-0",
        className
      )}
    >
      {children ?? <HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />}
    </UIDatePickerClear>
  )
}

/** The expected format, like "MM/DD/YYYY". */
export function DatePickerHint({ className, ...props }: Styled<ComponentProps<typeof UIDatePickerHint>>) {
  return <UIDatePickerHint {...props} className={cn("font-sans text-[12.5px] leading-[1.4] text-fg-3", className)} />
}

export interface DatePickerContentProps extends Styled<Omit<ComponentProps<typeof UIDatePickerContent>, "children">> {
  /** Calendar parts and presets. Without them, the popup renders a one-month calendar. */
  readonly children?: ReactNode
}

/** The glass popup holding the calendar (and any presets). */
export function DatePickerContent(
  { className, sideOffset = 6, align = "start", anchor, children, ...props }: DatePickerContentProps
) {
  const context = useContext(AnchorContext)
  return (
    <UIDatePickerContent
      {...props}
      anchor={anchor ?? context.anchor}
      align={align}
      sideOffset={sideOffset}
      className={cn(popupContentClass, "grid min-w-0 gap-y-2.5 rounded-[18px] p-3", className)}
    >
      {children ?? <CalendarBody />}
    </UIDatePickerContent>
  )
}

/** A row of presets under the calendar, split from it by a hairline. */
export function DatePickerPresets({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="date-picker-presets"
      {...props}
      className={cn("flex flex-wrap gap-1.5 border-t-[0.75px] border-line-1 pt-2.5", className)}
    />
  )
}

/** Picks its `value` and closes. Lit metal while its value is the one selected. */
export function DatePickerPreset({ className, ...props }: Styled<ComponentProps<typeof UIDatePickerPreset>>) {
  return (
    <UIDatePickerPreset
      {...props}
      className={cn(
        "h-[30px] cursor-pointer rounded-[9px] border-0 bg-white/4 px-2.5 font-sans text-[12.5px] leading-none font-medium text-fg-2",
        "shadow-[inset_0_0_0_0.75px_var(--line-1)] transition-[background-color,color,scale] duration-(--duration-fast) ease-press",
        "hover:bg-white/8 hover:text-fg-1 active:scale-96 focus-visible:shadow-[0_0_0_2px_var(--active)] focus-visible:outline-none",
        "data-selected:bg-linear-to-b data-selected:from-white data-selected:to-[#dcdcdf] data-selected:text-[#0a0a0b] data-selected:shadow-[inset_0_1px_0_#fff]",
        className
      )}
    />
  )
}
