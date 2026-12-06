import {
  Timeline as UITimeline,
  TimelineConnector as UITimelineConnector,
  TimelineDescription as UITimelineDescription,
  TimelineItem as UITimelineItem,
  TimelineMarker as UITimelineMarker,
  TimelineTime as UITimelineTime,
  TimelineTitle as UITimelineTitle
} from "@ui-sdk/react/timeline"
import type { ComponentProps, JSXElementConstructor } from "react"
import { cn } from "../../lib/cn.ts"

type ClassName = { readonly className?: string }
type Part<P extends JSXElementConstructor<any>> = Omit<ComponentProps<P>, "className"> & ClassName

/** What happened at an event: allowed, blocked (deny), revoked (warn), acting now (active). */
export type TimelineTone = "neutral" | "allow" | "deny" | "warn" | "active"

/**
 * Dated events in order on ui-sdk's Timeline: an agent's activity, a grant's lifecycle. One tab stop; arrow keys
 * move between events. `orientation="horizontal"` draws a stepper with `status` on each item.
 */
export function Timeline({ className, ...props }: Part<typeof UITimeline>) {
  return (
    <UITimeline
      className={cn(
        "group/timeline grid w-full [--timeline-ring:var(--ink-2)]",
        "data-[orientation=horizontal]:grid-cols-[repeat(var(--timeline-count,5),minmax(0,1fr))]",
        "max-sm:data-[orientation=horizontal]:grid-cols-1 max-sm:data-[orientation=horizontal]:gap-y-[18px]",
        className
      )}
      {...props}
    />
  )
}

export interface TimelineItemProps extends Part<typeof UITimelineItem> {
  readonly tone?: TimelineTone
}

export function TimelineItem({ className, tone = "neutral", ...props }: TimelineItemProps) {
  return (
    <UITimelineItem
      data-tone={tone}
      className={cn(
        "group/event relative grid grid-cols-[32px_minmax(0,1fr)_auto] gap-x-3.5 gap-y-1 rounded-xl pr-2.5 pb-[22px] pl-1.5 outline-none",
        "focus-visible:shadow-[0_0_0_2px_rgb(74_163_255/0.55)]",
        "max-sm:grid-cols-[32px_minmax(0,1fr)]",
        "data-[orientation=horizontal]:grid-cols-1 data-[orientation=horizontal]:justify-items-start",
        "data-[orientation=horizontal]:gap-y-1.5 data-[orientation=horizontal]:p-0 data-[orientation=horizontal]:pr-3",
        className
      )}
      {...props}
    />
  )
}

export function TimelineMarker({ className, ...props }: Part<typeof UITimelineMarker>) {
  return (
    <UITimelineMarker
      className={cn(
        "relative z-1 col-start-1 row-span-2 row-start-1 grid size-8 place-items-center rounded-[10px] text-fg-2",
        "bg-linear-to-b from-ink-4 to-ink-2 [&_svg]:size-[15px]",
        "shadow-[inset_0_0_0_0.75px_var(--line-3),inset_0_1px_0_rgb(255_255_255/0.07),0_0_0_4px_var(--timeline-ring)]",
        "group-data-[tone=allow]/event:text-allow group-data-[tone=allow]/event:shadow-[inset_0_0_0_0.75px_rgb(61_220_151/0.35),0_0_14px_-4px_rgb(61_220_151/0.6),0_0_0_4px_var(--timeline-ring)]",
        "group-data-[tone=deny]/event:text-deny group-data-[tone=deny]/event:shadow-[inset_0_0_0_0.75px_rgb(255_97_102/0.4),0_0_14px_-4px_rgb(255_97_102/0.6),0_0_0_4px_var(--timeline-ring)]",
        "group-data-[tone=warn]/event:text-warn group-data-[tone=warn]/event:shadow-[inset_0_0_0_0.75px_rgb(245_183_78/0.4),0_0_0_4px_var(--timeline-ring)]",
        "group-data-[tone=active]/event:text-active group-data-[tone=active]/event:shadow-[inset_0_0_0_0.75px_rgb(74_163_255/0.4),0_0_14px_-4px_rgb(74_163_255/0.6),0_0_0_4px_var(--timeline-ring)]",
        // Horizontal: a 14px step dot, filled once complete, lit blue while current.
        "data-[orientation=horizontal]:row-span-1 data-[orientation=horizontal]:mb-2 data-[orientation=horizontal]:size-3.5",
        "data-[orientation=horizontal]:rounded-full data-[orientation=horizontal]:bg-ink-1 data-[orientation=horizontal]:bg-none",
        "data-[orientation=horizontal]:shadow-[inset_0_0_0_1.5px_var(--fg-4),0_0_0_4px_var(--timeline-ring)]",
        "data-[orientation=horizontal]:data-complete:bg-fg-1 data-[orientation=horizontal]:data-complete:shadow-[0_0_10px_rgb(255_255_255/0.4),0_0_0_4px_var(--timeline-ring)]",
        "data-[orientation=horizontal]:data-current:bg-active data-[orientation=horizontal]:data-current:shadow-[0_0_0_4px_var(--timeline-ring),0_0_0_7px_rgb(74_163_255/0.2),0_0_14px_var(--active)]",
        className
      )}
      {...props}
    />
  )
}

export function TimelineConnector({ className, ...props }: Part<typeof UITimelineConnector>) {
  return (
    <UITimelineConnector
      className={cn(
        "absolute top-9 bottom-1 left-[21.5px] w-px bg-linear-to-b from-line-3 to-line-1 group-data-last/event:hidden",
        "data-[orientation=horizontal]:top-[6.5px] data-[orientation=horizontal]:right-1 data-[orientation=horizontal]:bottom-auto",
        "data-[orientation=horizontal]:left-[22px] data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-auto",
        "data-[orientation=horizontal]:bg-line-2 data-[orientation=horizontal]:bg-none",
        "data-[orientation=horizontal]:data-complete:bg-linear-to-r data-[orientation=horizontal]:data-complete:from-fg-2 data-[orientation=horizontal]:data-complete:to-line-3",
        "max-sm:data-[orientation=horizontal]:hidden",
        className
      )}
      {...props}
    />
  )
}

export function TimelineTitle({ className, ...props }: Part<typeof UITimelineTitle>) {
  return (
    <UITimelineTitle
      className={cn(
        "col-start-2 self-end pt-0.5 font-sans text-sm leading-[1.35] font-medium tracking-[-0.01em] text-fg-1",
        "data-upcoming:text-fg-3 data-[orientation=horizontal]:col-start-1",
        className
      )}
      {...props}
    />
  )
}

export function TimelineTime({ className, ...props }: Part<typeof UITimelineTime>) {
  return (
    <UITimelineTime
      className={cn(
        "col-start-3 row-start-1 self-end font-mono text-xs leading-[1.35] whitespace-nowrap text-fg-4 tabular-nums",
        "max-sm:col-start-2 max-sm:row-auto data-[orientation=horizontal]:col-start-1 data-[orientation=horizontal]:row-auto",
        className
      )}
      {...props}
    />
  )
}

export function TimelineDescription({ className, ...props }: Part<typeof UITimelineDescription>) {
  return (
    <UITimelineDescription
      className={cn(
        "col-start-2 col-end-[-1] text-[13px] leading-normal text-fg-3 [&_code]:font-mono [&_code]:text-xs [&_code]:text-fg-2",
        "data-[orientation=horizontal]:col-start-1",
        className
      )}
      {...props}
    />
  )
}
