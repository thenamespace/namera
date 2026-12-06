import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Waterfall as UIWaterfall,
  WaterfallAxis as UIWaterfallAxis,
  WaterfallBar as UIWaterfallBar,
  WaterfallCell as UIWaterfallCell,
  WaterfallColumnHeader as UIWaterfallColumnHeader,
  WaterfallHeaderRow as UIWaterfallHeaderRow,
  WaterfallIndicator as UIWaterfallIndicator,
  WaterfallMark as UIWaterfallMark,
  WaterfallRow as UIWaterfallRow,
  WaterfallRowHeader as UIWaterfallRowHeader
} from "@ui-sdk/react/waterfall"
export {
  createWaterfallController,
  visibleWaterfallRows,
  type WaterfallData,
  type WaterfallDataItem
} from "@ui-sdk/react/waterfall"
import type { ComponentProps, CSSProperties, JSXElementConstructor, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

type ClassName = { readonly className?: string }
type Part<P extends JSXElementConstructor<any>> = Omit<ComponentProps<P>, "className"> & ClassName

export interface WaterfallProps extends Part<typeof UIWaterfall> {
  /** Grid columns for every row, the timeline last. */
  readonly columns?: string
}

/**
 * Spans on one time axis, on ui-sdk's Waterfall: a user operation's validation, policy checks and execution. A
 * treegrid: arrow keys walk spans, Right and Left expand and collapse.
 */
export function Waterfall(
  { className, columns = "minmax(160px,240px) minmax(0,1fr)", style, ...props }: WaterfallProps
) {
  return (
    <UIWaterfall
      className={cn(
        "grid grid-cols-(--waterfall-columns) overflow-hidden rounded-[18px] bg-ink-1 font-sans text-[13px]",
        "shadow-[inset_0_0_0_0.75px_var(--line-2)]",
        className
      )}
      style={{ ...({ "--waterfall-columns": columns } as CSSProperties), ...(typeof style === "object" ? style : {}) }}
      {...props}
    />
  )
}

export function WaterfallHeaderRow({ className, ...props }: Part<typeof UIWaterfallHeaderRow>) {
  return (
    <UIWaterfallHeaderRow
      className={cn("col-span-full grid grid-cols-subgrid border-b-[0.75px] border-line-2", className)}
      {...props}
    />
  )
}

export function WaterfallColumnHeader({ className, ...props }: Part<typeof UIWaterfallColumnHeader>) {
  return (
    <UIWaterfallColumnHeader
      className={cn(
        "relative flex h-[38px] items-center px-3 text-left font-mono text-[11px] leading-none font-medium tracking-[0.06em] text-fg-3 uppercase",
        className
      )}
      {...props}
    />
  )
}

/** Round-time ticks across the timeline header, with faint guides down the rows. */
export function WaterfallAxis({ className, ...props }: Part<typeof UIWaterfallAxis>) {
  return (
    <UIWaterfallAxis
      className={cn(
        "absolute inset-x-3 inset-y-0 normal-case",
        "[&_[data-slot=waterfall-tick]]:absolute [&_[data-slot=waterfall-tick]]:inset-y-0",
        "[&_[data-slot=waterfall-tick]]:start-(--waterfall-tick) [&_[data-slot=waterfall-tick]]:flex",
        "[&_[data-slot=waterfall-tick]]:items-end [&_[data-slot=waterfall-tick]]:pb-2 [&_[data-slot=waterfall-tick]]:ps-1.5",
        "[&_[data-slot=waterfall-tick]]:font-mono [&_[data-slot=waterfall-tick]]:text-[11px]",
        "[&_[data-slot=waterfall-tick]]:tracking-normal [&_[data-slot=waterfall-tick]]:text-fg-4 [&_[data-slot=waterfall-tick]]:tabular-nums",
        "[&_[data-slot=waterfall-tick]]:border-s-[0.75px] [&_[data-slot=waterfall-tick]]:border-line-1",
        className
      )}
      {...props}
    />
  )
}

/** A named moment on the axis, like when the bundler submitted the operation. */
export function WaterfallMark({ className, ...props }: Part<typeof UIWaterfallMark>) {
  return (
    <UIWaterfallMark
      className={cn(
        // Spans the axis, then shifts by its own width × the mark's share, so the hairline lands on the time.
        "pointer-events-none absolute inset-x-3 inset-y-0 z-1 flex translate-x-(--waterfall-mark) items-start",
        "border-s border-dashed border-active/70 ps-1.5 pt-1",
        "font-sans text-[10.5px] leading-none tracking-normal whitespace-nowrap text-active normal-case data-outside:hidden",
        className
      )}
      {...props}
    />
  )
}

export function WaterfallRow({ className, ...props }: Part<typeof UIWaterfallRow>) {
  return (
    <UIWaterfallRow
      className={cn(
        "group/row col-span-full grid h-10 cursor-default grid-cols-subgrid items-center outline-none",
        "border-b-[0.75px] border-line-1 last:border-b-0 transition-[background] duration-(--duration-fast)",
        "hover:bg-white/[0.025] data-selected:bg-active/6",
        "focus-visible:shadow-[inset_0_0_0_1px_rgb(74_163_255/0.7)]",
        className
      )}
      {...props}
    />
  )
}

export function WaterfallRowHeader({ className, ...props }: Part<typeof UIWaterfallRowHeader>) {
  return (
    <UIWaterfallRowHeader
      className={cn(
        "flex min-w-0 items-center gap-1.5 truncate pe-3 font-mono text-[12.5px] text-fg-2",
        "ps-[calc(12px+(var(--waterfall-level,1)-1)*16px)] not-data-branch:ps-[calc(32px+(var(--waterfall-level,1)-1)*16px)]",
        "group-data-selected/row:text-fg-1 group-data-selected/row:shadow-[inset_2px_0_0_var(--active)]",
        className
      )}
      {...props}
    />
  )
}

export function WaterfallIndicator(
  { className, children, ...props }:
    & Omit<Part<typeof UIWaterfallIndicator>, "children">
    & { readonly children?: ReactNode }
) {
  return (
    <UIWaterfallIndicator
      className={cn(
        "grid size-3.5 shrink-0 cursor-pointer place-items-center text-fg-4 [&_svg]:size-3.5",
        "transition-[rotate,color] duration-(--duration-base) ease-spring data-expanded:rotate-90 hover:text-fg-2",
        className
      )}
      {...props}
    >
      {children ?? <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden="true" />}
    </UIWaterfallIndicator>
  )
}

export function WaterfallCell({ className, ...props }: Part<typeof UIWaterfallCell>) {
  return (
    <UIWaterfallCell
      className={cn("truncate px-3 text-end font-mono text-xs text-fg-3 tabular-nums", className)}
      {...props}
    />
  )
}

export interface WaterfallBarProps extends Part<typeof UIWaterfallBar> {
  /** Colour only for an outcome: `allow` passed, `deny` reverted or was blocked. */
  readonly tone?: "default" | "allow" | "deny"
}

/** The span's bar on the timeline. */
export function WaterfallBar({ className, tone = "default", ...props }: WaterfallBarProps) {
  return (
    <UIWaterfallBar
      data-tone={tone}
      className={cn(
        "relative h-full mx-3",
        "before:absolute before:inset-y-[13px] before:start-(--waterfall-start) before:w-(--waterfall-size) before:min-w-[3px]",
        "before:rounded-[3px] before:bg-linear-to-r before:from-white/45 before:to-white/80",
        "before:shadow-[inset_0_1px_0_rgb(255_255_255/0.3)] before:transition-[background,box-shadow] before:duration-(--duration-fast)",
        "group-data-branch/row:before:from-white/18 group-data-branch/row:before:to-white/30",
        "group-data-branch/row:before:shadow-[inset_0_0_0_0.75px_var(--line-3)]",
        "group-data-selected/row:before:shadow-[0_0_10px_rgb(255_255_255/0.35)]",
        "data-[tone=allow]:before:from-allow/50 data-[tone=allow]:before:to-allow",
        "data-[tone=deny]:before:from-deny/50 data-[tone=deny]:before:to-deny",
        className
      )}
      {...props}
    />
  )
}
