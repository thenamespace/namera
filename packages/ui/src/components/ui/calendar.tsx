import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Calendar as UICalendar,
  CalendarDay as UICalendarDay,
  CalendarGrid as UICalendarGrid,
  CalendarHeading as UICalendarHeading,
  CalendarNext as UICalendarNext,
  CalendarPrevious as UICalendarPrevious,
  CalendarWeekday as UICalendarWeekday,
  CalendarWeekdays as UICalendarWeekdays,
  CalendarWeeks as UICalendarWeeks
} from "@ui-sdk/react/calendar"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

export interface CalendarProps extends Styled<Omit<ComponentProps<typeof UICalendar>, "children">> {
  /** Custom parts. Without them, the calendar renders its header and one grid per month shown. */
  readonly children?: ReactNode
}

/**
 * A month calendar on ui-sdk's Calendar: lit-metal selected days, ranges joined into one bar, a blue dot on today.
 * `mode` picks one date, several, or a range.
 */
export function Calendar({ className, children, months, ...props }: CalendarProps) {
  return (
    <UICalendar
      {...props}
      {...(months === undefined ? {} : { months })}
      className={cn(
        "inline-grid w-fit gap-y-2.5 rounded-[18px] p-3.5 font-sans text-[13.5px] text-fg-1",
        "bg-[radial-gradient(80%_50%_at_50%_0%,rgb(255_255_255/0.035),transparent),var(--ink-1)]",
        "shadow-[inset_0_0_0_0.75px_var(--line-2),inset_0_1px_0_rgb(255_255_255/0.05),var(--shadow-lift-2)]",
        "data-disabled:opacity-45",
        className
      )}
    >
      {children ?? <CalendarBody months={months ?? 1} />}
    </UICalendar>
  )
}

/** The header (previous, heading, next) over one grid per month shown. Also the default date picker popup. */
export function CalendarBody({ months = 1 }: { readonly months?: number }) {
  return (
    <>
      <CalendarHeader>
        <CalendarPrevious />
        <CalendarHeading />
        <CalendarNext />
      </CalendarHeader>
      <div data-slot="calendar-months" className="flex items-start gap-5">
        {Array.from({ length: months }, (_, offset) => <CalendarGrid key={offset} offset={offset} />)}
      </div>
    </>
  )
}

export function CalendarHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="calendar-header" {...props} className={cn("flex items-center justify-between gap-2", className)} />
  )
}

export function CalendarHeading({ className, ...props }: Styled<ComponentProps<typeof UICalendarHeading>>) {
  return (
    <UICalendarHeading
      {...props}
      className={cn("m-0 text-sm leading-none font-medium tracking-[-0.01em] text-fg-1 tabular-nums", className)}
    />
  )
}

const stepClass = cn(
  "inline-grid size-[30px] cursor-pointer place-items-center rounded-[9px] border-0 bg-transparent p-0 text-fg-3",
  "transition-[color,background-color,scale] duration-(--duration-fast) ease-press [&_svg]:size-[15px]",
  "hover:not-data-disabled:bg-white/6 hover:not-data-disabled:text-fg-1 active:not-data-disabled:scale-90",
  "focus-visible:shadow-[0_0_0_2px_var(--active)] focus-visible:outline-none data-disabled:cursor-default data-disabled:opacity-30"
)

export function CalendarPrevious(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UICalendarPrevious>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UICalendarPrevious {...props} className={cn(stepClass, className)}>
      {children ?? <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden="true" />}
    </UICalendarPrevious>
  )
}

export function CalendarNext(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UICalendarNext>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UICalendarNext {...props} className={cn(stepClass, className)}>
      {children ?? <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden="true" />}
    </UICalendarNext>
  )
}

/** One month's table. Without children, it renders its weekday headers and days. */
export function CalendarGrid(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UICalendarGrid>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UICalendarGrid {...props} className={cn("border-separate border-spacing-0", className)}>
      {children ?? (
        <>
          <UICalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</UICalendarWeekdays>
          <UICalendarWeeks>{(cell) => <CalendarDay value={cell.date} />}</UICalendarWeeks>
        </>
      )}
    </UICalendarGrid>
  )
}

export const CalendarWeekdays = UICalendarWeekdays
export const CalendarWeeks = UICalendarWeeks

export function CalendarWeekday({ className, ...props }: Styled<ComponentProps<typeof UICalendarWeekday>>) {
  return (
    <UICalendarWeekday
      {...props}
      className={cn(
        "h-[26px] w-9 p-0 text-center align-middle font-mono text-[11px] leading-none font-medium tracking-[0.06em] text-fg-4 uppercase",
        className
      )}
    />
  )
}

/** A day: lit metal when selected, joined into a bar across a range, a blue dot on today. */
export function CalendarDay({ className, ...props }: Styled<ComponentProps<typeof UICalendarDay>>) {
  return (
    <UICalendarDay
      {...props}
      className={cn(
        "relative size-9 cursor-pointer rounded-[10px] p-0 text-center align-middle text-[13px] text-fg-2 tabular-nums outline-none select-none",
        "transition-[background-color,color,scale] duration-75 ease-press",
        "hover:not-data-outside:not-data-disabled:not-data-unavailable:not-data-selected:bg-white/6",
        "hover:not-data-outside:not-data-disabled:not-data-unavailable:not-data-selected:text-fg-1",
        "hover:not-data-outside:not-data-disabled:not-data-unavailable:not-data-selected:shadow-[inset_0_0_0_0.75px_var(--line-1)]",
        "active:not-data-disabled:not-data-unavailable:scale-92",
        "data-today:font-semibold data-today:text-fg-1",
        "data-today:after:absolute data-today:after:bottom-[5px] data-today:after:left-1/2 data-today:after:size-1 data-today:after:-translate-x-1/2",
        "data-today:after:rounded-full data-today:after:bg-active data-today:after:shadow-[0_0_6px_var(--active)] data-today:after:content-['']",
        "data-outside:text-fg-4 data-disabled:cursor-not-allowed data-disabled:text-fg-4",
        "data-unavailable:cursor-not-allowed data-unavailable:text-fg-4 data-unavailable:line-through",
        "data-preview:not-data-selected:rounded-none data-preview:not-data-selected:bg-white/[0.035]",
        "data-range-middle:rounded-none data-range-middle:bg-white/6 data-range-middle:text-fg-1",
        // The bar rounds off where a week row ends.
        "data-range-middle:first:rounded-s-[10px] data-range-middle:last:rounded-e-[10px]",
        // Selected ends are lit metal, like the primary button.
        "data-selected:not-data-range-middle:bg-linear-to-b data-selected:not-data-range-middle:from-white data-selected:not-data-range-middle:to-[#dcdcdf]",
        "data-selected:not-data-range-middle:font-semibold data-selected:not-data-range-middle:text-[#0a0a0b]",
        "data-selected:not-data-range-middle:shadow-[inset_0_1px_0_#fff,0_2px_10px_-2px_rgb(255_255_255/0.3)]",
        "data-selected:not-data-range-middle:animate-in data-selected:not-data-range-middle:zoom-in-90 data-selected:not-data-range-middle:duration-(--duration-base) data-selected:not-data-range-middle:ease-spring",
        "data-range-start:not-data-range-end:rounded-e-none data-range-end:not-data-range-start:rounded-s-none",
        "data-selected:data-today:after:bg-[#0a0a0b] data-selected:data-today:after:shadow-none",
        "data-range-middle:data-today:after:bg-active",
        "focus-visible:shadow-[inset_0_0_0_1.5px_rgb(74_163_255/0.8)]",
        className
      )}
    />
  )
}
