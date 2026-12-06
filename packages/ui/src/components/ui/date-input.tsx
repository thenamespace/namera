import { DateInput as UIDateInput, DateInputSegment as UIDateInputSegment } from "@ui-sdk/react/date-input"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { inputBoxVariants, type InputSize } from "./input.tsx"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

/** The segmented box date and time inputs share: the input box, sized to its segments. */
export const segmentedBoxClass = (size: InputSize) =>
  cn(
    inputBoxVariants({ size, focus: "within" }),
    "inline-flex w-fit items-center gap-0 px-2.5 font-sans tabular-nums",
    "data-invalid:[--edge:inset_0_0_0_1px_rgb(255_97_102/0.62)] data-invalid:has-focus-visible:[--ring:0_0_0_3px_rgb(255_97_102/0.16)]"
  )

/** One unit of a segmented date or time: blue while focused, muted between units. */
export const segmentClass = cn(
  "h-6 rounded-md border-0 bg-transparent px-[3px] text-center font-sans text-sm leading-none font-medium text-fg-1 tabular-nums",
  "field-sizing-content caret-transparent outline-none transition-colors duration-(--duration-instant) placeholder:text-fg-4",
  "focus:bg-active/24 focus:text-white focus:shadow-[inset_0_0_0_0.75px_rgb(74_163_255/0.5)] focus:placeholder:text-white/60",
  "data-[type=literal]:px-px data-[type=literal]:pt-0.5 data-[type=literal]:font-normal data-[type=literal]:text-fg-4 data-[type=dayPeriod]:text-fg-2",
  "data-disabled:text-fg-4 data-readonly:text-fg-2"
)

export interface DateInputProps extends Styled<ComponentProps<typeof UIDateInput>> {
  readonly size?: InputSize
}

/** A date typed segment by segment, in the locale's order, on ui-sdk's Date Input. */
export function DateInput({ className, size = "md", ...props }: DateInputProps) {
  return (
    <UIDateInput {...props} data-size={size} className={cn(segmentedBoxClass(size), className)}>
      {props.children ??
        (({ segments }) => segments.map((segment) => <DateInputSegment key={segment.key} segment={segment} />))}
    </UIDateInput>
  )
}

export function DateInputSegment({ className, ...props }: Styled<ComponentProps<typeof UIDateInputSegment>>) {
  return <UIDateInputSegment {...props} className={cn(segmentClass, className)} />
}
