import { ArrowDown01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ScrollArea as UIScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar as UIScrollAreaScrollbar,
  ScrollAreaScrollToEnd as UIScrollAreaScrollToEnd,
  ScrollAreaThumb,
  ScrollAreaViewport
} from "@ui-sdk/react/scroll-area"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

type ClassName = { readonly className?: string }

const fadeY =
  "[mask-image:linear-gradient(to_bottom,transparent,#000_min(48px,var(--scroll-area-overflow-y-start,0px)),#000_calc(100%-min(48px,var(--scroll-area-overflow-y-end,0px))),transparent)]"
const fadeX =
  "[mask-image:linear-gradient(to_right,transparent,#000_min(64px,var(--scroll-area-overflow-x-start,0px)),#000_calc(100%-min(64px,var(--scroll-area-overflow-x-end,0px))),transparent)]"

export interface ScrollAreaProps
  extends Omit<ComponentProps<typeof UIScrollArea>, "className" | "children">, ClassName
{
  readonly children?: ReactNode
  /** Names the viewport as a region landmark, worth finding with a screen reader. */
  readonly label?: string
  /** Which axes get scrollbars. */
  readonly orientation?: "vertical" | "horizontal" | "both"
  /** Fades the content out at an edge while there's more past it. */
  readonly fade?: boolean
  /** Drops the hairline frame, for a scroll area inside a card or popover. */
  readonly bare?: boolean
  readonly viewportClassName?: string
  /** Rendered over the viewport, inside the root: a `ScrollAreaScrollToEnd`, a sticky badge. */
  readonly overlay?: ReactNode
}

/** Native scrolling with thin brand scrollbars that appear on hover and while scrolling, on ui-sdk's ScrollArea. */
export function ScrollArea(
  { className, children, label, orientation = "vertical", fade, bare, viewportClassName, overlay, ...props }:
    ScrollAreaProps
) {
  return (
    <UIScrollArea
      type="hover"
      className={cn(
        "relative min-h-0 overflow-hidden rounded-2xl",
        bare !== true && "bg-white/[0.015] shadow-[inset_0_0_0_0.75px_var(--line-2)]",
        className
      )}
      {...props}
    >
      <ScrollAreaViewport
        {...(label === undefined ? {} : { role: "region", "aria-label": label })}
        className={cn(
          "size-full rounded-[inherit] outline-none",
          "[--scroll-area-overflow-x-end:inherit] [--scroll-area-overflow-x-start:inherit]",
          "[--scroll-area-overflow-y-end:inherit] [--scroll-area-overflow-y-start:inherit]",
          "focus-visible:shadow-[inset_0_0_0_1px_rgb(74_163_255/0.7),0_0_0_3px_rgb(74_163_255/0.18)]",
          fade === true && orientation === "horizontal" && fadeX,
          fade === true && orientation !== "horizontal" && fadeY,
          viewportClassName
        )}
      >
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      {overlay}
      {orientation !== "horizontal" && <ScrollBar orientation="vertical" />}
      {orientation !== "vertical" && <ScrollBar orientation="horizontal" />}
    </UIScrollArea>
  )
}

/** A scrollbar for one axis; `ScrollArea` renders them for you. */
export function ScrollBar(
  { className, ...props }: Omit<ComponentProps<typeof UIScrollAreaScrollbar>, "className" | "children"> & ClassName
) {
  return (
    <UIScrollAreaScrollbar
      className={cn(
        "z-2 p-[3px] opacity-0 transition-[opacity] duration-(--duration-base) ease-glide",
        "data-[orientation=vertical]:w-[11px] data-[orientation=horizontal]:h-[11px]",
        "data-visible:opacity-100 data-dragging:opacity-100 group/bar",
        className
      )}
      {...props}
    >
      <ScrollAreaThumb
        className={cn(
          "rounded-full bg-white/16 transition-[background] duration-(--duration-fast)",
          "group-hover/bar:bg-white/30 data-dragging:bg-white/50"
        )}
      />
    </UIScrollAreaScrollbar>
  )
}

/** A floating pill that jumps to the end, shown while the view is away from it: for logs and activity feeds. */
export function ScrollAreaScrollToEnd(
  { className, children, ...props }: Omit<ComponentProps<typeof UIScrollAreaScrollToEnd>, "className" | "children"> & {
    readonly className?: string
    readonly children?: ReactNode
  }
) {
  return (
    <UIScrollAreaScrollToEnd
      className={cn(
        "surface-float absolute bottom-3.5 left-1/2 z-3 inline-flex h-[30px] -translate-x-1/2 cursor-pointer items-center gap-1.5",
        "rounded-full px-3 font-sans text-[12.5px] leading-none font-medium text-fg-1 tabular-nums",
        "pointer-events-none scale-90 opacity-0 blur-[2px]",
        "transition-[opacity,scale,filter] duration-(--duration-base) ease-spring",
        "data-visible:pointer-events-auto data-visible:scale-100 data-visible:opacity-100 data-visible:blur-none",
        "focus-visible:focus-ring [&_svg]:size-[13px]",
        className
      )}
      {...props}
    >
      <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden="true" />
      {children ?? "Latest"}
    </UIScrollAreaScrollToEnd>
  )
}
