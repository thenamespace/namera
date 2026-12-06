import {
  PopoverArrow as UIPopoverArrow,
  PopoverContent as UIPopoverContent,
  PopoverDescription as UIPopoverDescription,
  PopoverTitle as UIPopoverTitle
} from "@ui-sdk/react/popover"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { popupMotion, popupSurface } from "../../lib/overlay.ts"

export { createPopoverController, Popover, PopoverClose, PopoverShortcut, PopoverTrigger } from "@ui-sdk/react/popover"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }

/**
 * A rotated square that shares the glass and its hairline, for popovers and hover cards. ui-sdk places it on the
 * edge facing the trigger; `data-side` turns it to face out.
 */
export const arrowClass = [
  "size-2.5 rounded-[2px] bg-[rgb(24_24_28)] shadow-[0.75px_0.75px_0_0_var(--line-3)]",
  "data-[side=top]:-bottom-[5px] data-[side=top]:rotate-45",
  "data-[side=bottom]:-top-[5px] data-[side=bottom]:rotate-[225deg]",
  "data-[side=left]:-right-[5px] data-[side=left]:-rotate-45",
  "data-[side=right]:-left-[5px] data-[side=right]:rotate-[135deg]"
].join(" ")

/** The panel. 8px off its trigger by default; on small touch screens with `presentation="auto"`, a sheet. */
export function PopoverContent(
  { className, sideOffset = 8, ...props }: Styled<ComponentProps<typeof UIPopoverContent>>
) {
  return (
    <UIPopoverContent
      sideOffset={sideOffset}
      {...props}
      className={cn(
        popupSurface,
        popupMotion,
        "flex max-h-(--available-height) max-w-[min(340px,calc(100vw-24px))] flex-col gap-2.5 overflow-y-auto overscroll-contain rounded-2xl p-4",
        "font-body text-[13.5px] leading-normal has-[>[data-slot=popover-arrow]]:overflow-visible",
        "data-[presentation=sheet]:max-w-none data-[presentation=sheet]:rounded-t-3xl data-[presentation=sheet]:rounded-b-none",
        "data-[presentation=sheet]:px-5 data-[presentation=sheet]:pt-5 data-[presentation=sheet]:pb-[max(20px,env(safe-area-inset-bottom))]",
        className
      )}
    />
  )
}

export function PopoverArrow({ className, ...props }: Styled<ComponentProps<typeof UIPopoverArrow>>) {
  return <UIPopoverArrow {...props} className={cn(arrowClass, className)} />
}

export function PopoverHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="popover-header" {...props} className={cn("grid gap-1", className)} />
}

export function PopoverTitle({ className, ...props }: Styled<ComponentProps<typeof UIPopoverTitle>>) {
  return (
    <UIPopoverTitle
      {...props}
      className={cn("m-0 font-sans text-sm leading-[1.3] font-medium tracking-[-0.01em] text-fg-1", className)}
    />
  )
}

export function PopoverDescription({ className, ...props }: Styled<ComponentProps<typeof UIPopoverDescription>>) {
  return <UIPopoverDescription {...props} className={cn("m-0 text-[13px] leading-normal text-fg-3", className)} />
}
