import {
  HoverCardArrow as UIHoverCardArrow,
  HoverCardContent as UIHoverCardContent,
  HoverCardTrigger as UIHoverCardTrigger
} from "@ui-sdk/react/hover-card"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { popupMotion, popupSurface } from "../../lib/overlay.ts"
import { arrowClass } from "./popover.tsx"

export { createHoverCardController, HoverCard } from "@ui-sdk/react/hover-card"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }

/** The link that previews. A dotted underline says there is more behind it. */
export function HoverCardTrigger({ className, ...props }: Styled<ComponentProps<typeof UIHoverCardTrigger>>) {
  return (
    <UIHoverCardTrigger
      {...props}
      className={cn(
        "rounded-[4px] text-fg-1 underline decoration-white/35 decoration-dotted underline-offset-4",
        "transition-[text-decoration-color,background-color] duration-(--duration-fast)",
        "hover:bg-white/5 hover:decoration-current data-open:bg-white/5 data-open:decoration-current",
        "focus-visible:outline-none focus-visible:focus-ring",
        className
      )}
    />
  )
}

/** The preview. Everything in it must also be reachable from the page the link opens. */
export function HoverCardContent(
  { className, sideOffset = 8, ...props }: Styled<ComponentProps<typeof UIHoverCardContent>>
) {
  return (
    <UIHoverCardContent
      sideOffset={sideOffset}
      {...props}
      className={cn(
        popupSurface,
        popupMotion,
        "flex w-[300px] max-w-[min(340px,calc(100vw-24px))] flex-col gap-3.5 rounded-2xl p-4 font-body text-[13.5px] leading-normal",
        "has-[>[data-slot=hover-card-arrow]]:overflow-visible",
        className
      )}
    />
  )
}

export function HoverCardArrow({ className, ...props }: Styled<ComponentProps<typeof UIHoverCardArrow>>) {
  return <UIHoverCardArrow {...props} className={cn(arrowClass, className)} />
}
