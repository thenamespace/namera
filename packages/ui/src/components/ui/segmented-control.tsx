import {
  SegmentedControl as UISegmentedControl,
  SegmentedControlIndicator as UISegmentedControlIndicator,
  SegmentedControlItem as UISegmentedControlItem
} from "@ui-sdk/react/segmented-control"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

export interface SegmentedControlProps extends Omit<Styled<ComponentProps<typeof UISegmentedControl>>, "children"> {
  readonly children?: ReactNode
  readonly size?: "sm" | "md"
}

/**
 * One choice from a few, on ui-sdk's SegmentedControl. A glass indicator springs to the checked item; it renders
 * itself unless you pass a `SegmentedControlIndicator` of your own.
 */
export function SegmentedControl({ className, size = "md", children, ...props }: SegmentedControlProps) {
  return (
    <UISegmentedControl
      {...props}
      data-size={size}
      className={cn(
        "group/segmented relative inline-flex gap-0.5 rounded-[13px] bg-ink-1 p-[3px]",
        "shadow-[inset_0_0_0_0.75px_var(--line-2),inset_0_1px_2px_rgb(0_0_0/0.5)]",
        "data-[orientation=vertical]:flex-col data-disabled:opacity-45 data-[size=sm]:rounded-[10px]",
        className
      )}
    >
      <SegmentedControlIndicator />
      {children}
    </UISegmentedControl>
  )
}

export function SegmentedControlIndicator(
  { className, ...props }: Styled<ComponentProps<typeof UISegmentedControlIndicator>>
) {
  return (
    <UISegmentedControlIndicator
      {...props}
      className={cn(
        "absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left)",
        "h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-[9px]",
        "group-data-[size=sm]/segmented:rounded-[7px]",
        "bg-[linear-gradient(180deg,rgb(255_255_255/0.1),rgb(255_255_255/0.055)),var(--ink-3)]",
        "shadow-[inset_0_1px_0_rgb(255_255_255/0.08),inset_0_0_0_0.75px_var(--line-2),0_1px_3px_rgb(0_0_0/0.5),0_4px_10px_-4px_rgb(0_0_0/0.6)]",
        "transition-[left,top,width,height] duration-[380ms] ease-spring not-data-visible:invisible not-data-visible:transition-none",
        className
      )}
    />
  )
}

export function SegmentedControlItem({ className, ...props }: Styled<ComponentProps<typeof UISegmentedControlItem>>) {
  return (
    <UISegmentedControlItem
      {...props}
      className={cn(
        "relative z-[1] inline-flex h-8 cursor-pointer items-center justify-center gap-[7px] rounded-[9px] px-3.5",
        "font-sans text-[13px] leading-none font-medium tracking-[-0.005em] text-fg-3 transition-colors duration-(--duration-fast)",
        "hover:not-data-disabled:text-fg-2 data-checked:text-fg-1 data-disabled:cursor-not-allowed data-disabled:opacity-35",
        "focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_1.5px_rgb(74_163_255/0.7)] [&_svg]:size-3.5",
        "group-data-[size=sm]/segmented:h-[26px] group-data-[size=sm]/segmented:rounded-[7px] group-data-[size=sm]/segmented:px-2.5 group-data-[size=sm]/segmented:text-xs",
        className
      )}
    />
  )
}
