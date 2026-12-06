import {
  Tooltip as UITooltip,
  TooltipArrow as UITooltipArrow,
  TooltipContent as UITooltipContent,
  TooltipShortcut as UITooltipShortcut
} from "@ui-sdk/react/tooltip"
import { type ComponentProps, createContext, type ReactNode, useContext, useMemo } from "react"
import { cn } from "../../lib/cn.ts"
import { keyCap } from "../../lib/overlay.ts"

export { createTooltipController, TooltipTrigger } from "@ui-sdk/react/tooltip"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }

interface TooltipTiming {
  readonly delay: number
  readonly closeDelay: number
}

const TooltipTimingContext = createContext<TooltipTiming>({ delay: 150, closeDelay: 0 })

/**
 * Sets the delay for every tooltip inside. ui-sdk groups tooltips on its own: once one is open, the next opens at
 * once, so moving along a toolbar reads as one tip following the pointer.
 */
export function TooltipProvider(
  { delay = 150, closeDelay = 0, children }: { delay?: number; closeDelay?: number; children?: ReactNode }
) {
  const timing = useMemo(() => ({ delay, closeDelay }), [delay, closeDelay])
  return <TooltipTimingContext value={timing}>{children}</TooltipTimingContext>
}

/** A tooltip with the provider's delay, 150ms by default. */
export function Tooltip(props: ComponentProps<typeof UITooltip>) {
  const timing = useContext(TooltipTimingContext)
  return <UITooltip delay={timing.delay} closeDelay={timing.closeDelay} {...props} />
}

/** Small dark glass, 6px off the trigger. A tip that opens at once (`data-instant`) skips its entrance. */
export function TooltipContent(
  { className, sideOffset = 6, ...props }: Styled<ComponentProps<typeof UITooltipContent>>
) {
  return (
    <UITooltipContent
      sideOffset={sideOffset}
      {...props}
      className={cn(
        "m-0 inline-flex max-w-[260px] items-center gap-2 overflow-visible rounded-lg border-0 px-[9px] py-[5px]",
        "font-sans text-[12.5px] leading-[1.35] font-[450] tracking-[-0.005em] text-fg-1",
        "bg-[rgb(20_20_24/0.86)] backdrop-blur-[14px] backdrop-saturate-140",
        "shadow-[0_6px_20px_-6px_rgb(0_0_0/0.8),0_0_0_0.75px_var(--line-3),inset_0_1px_0_rgb(255_255_255/0.06)]",
        "origin-(--transform-origin)",
        "[transition:opacity_var(--duration-fast)_var(--ease-glide),scale_var(--duration-base)_var(--ease-spring),translate_var(--duration-base)_var(--ease-glide)]",
        "data-starting-style:scale-96 data-starting-style:opacity-0",
        "data-starting-style:data-[side=top]:translate-y-[3px] data-starting-style:data-[side=bottom]:-translate-y-[3px]",
        "data-starting-style:data-[side=left]:translate-x-[3px] data-starting-style:data-[side=right]:-translate-x-[3px]",
        "data-ending-style:opacity-0 data-ending-style:duration-(--duration-instant) data-ending-style:ease-exit",
        "data-instant:transition-none",
        className
      )}
    />
  )
}

export function TooltipArrow({ className, ...props }: Styled<ComponentProps<typeof UITooltipArrow>>) {
  return (
    <UITooltipArrow
      {...props}
      className={cn(
        "size-2 rounded-[2px] bg-[rgb(20_20_24)] shadow-[0.75px_0.75px_0_0_var(--line-3)]",
        "data-[side=top]:-bottom-1 data-[side=top]:rotate-45 data-[side=bottom]:-top-1 data-[side=bottom]:rotate-[225deg]",
        "data-[side=left]:-right-1 data-[side=left]:-rotate-45 data-[side=right]:-left-1 data-[side=right]:rotate-[135deg]",
        className
      )}
    />
  )
}

/** The tooltip's `shortcut`, as a key cap: `⌘B` on Apple platforms, `Ctrl+B` elsewhere. */
export function TooltipShortcut({ className, ...props }: Styled<ComponentProps<typeof UITooltipShortcut>>) {
  return <UITooltipShortcut {...props} className={cn(keyCap, "-mr-1 text-fg-3", className)} />
}
