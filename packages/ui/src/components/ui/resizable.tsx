import {
  Resizable as UIResizable,
  ResizableHandle as UIResizableHandle,
  ResizablePanel as UIResizablePanel
} from "@ui-sdk/react/resizable"
import type { ComponentProps, JSXElementConstructor } from "react"
import { cn } from "../../lib/cn.ts"

type ClassName = { readonly className?: string }
type Part<P extends JSXElementConstructor<any>> = Omit<ComponentProps<P>, "className"> & ClassName

/** Panels people size by dragging the handle between them or with the arrow keys, on ui-sdk's Resizable. */
export function Resizable({ className, ...props }: Part<typeof UIResizable>) {
  return (
    <UIResizable
      className={cn(
        "group/resizable min-h-0 overflow-hidden rounded-2xl bg-ink-1 shadow-[inset_0_0_0_0.75px_var(--line-2)]",
        "[&_[data-slot=resizable]]:rounded-none [&_[data-slot=resizable]]:bg-transparent [&_[data-slot=resizable]]:shadow-none",
        className
      )}
      {...props}
    />
  )
}

export function ResizablePanel({ className, ...props }: Part<typeof UIResizablePanel>) {
  return (
    <UIResizablePanel
      className={cn(
        "min-h-0 min-w-0 transition-opacity duration-(--duration-base) data-collapsed:opacity-40",
        className
      )}
      {...props}
    />
  )
}

export interface ResizableHandleProps extends Omit<Part<typeof UIResizableHandle>, "children"> {
  /** Shows the grip pill on the hairline. */
  readonly withGrip?: boolean
}

/** The hairline between panels. Name it with `aria-label`, like "Resize policy list". */
export function ResizableHandle({ className, withGrip = true, ...props }: ResizableHandleProps) {
  return (
    <UIResizableHandle
      className={cn(
        "group/handle relative z-1 grid shrink-0 place-items-center overflow-visible bg-line-2 outline-none",
        "transition-[background] duration-(--duration-fast)",
        "data-[orientation=horizontal]:w-[0.75px] data-[orientation=vertical]:h-[0.75px]",
        "hover:bg-line-3 data-hovering:bg-line-3 data-dragging:bg-white/40 focus-visible:bg-active",
        "data-disabled:bg-line-1",
        className
      )}
      {...props}
    >
      {withGrip && (
        <span
          aria-hidden="true"
          className={cn(
            "rounded-[4px] bg-linear-to-b from-[#3a3a41] to-[#25252a]",
            "shadow-[inset_0_0_0_0.75px_var(--line-3),inset_0_1px_0_rgb(255_255_255/0.12),0_1px_4px_rgb(0_0_0/0.6)]",
            "transition-[background,box-shadow,scale] duration-(--duration-base) ease-spring",
            "group-data-[orientation=horizontal]/handle:h-7 group-data-[orientation=horizontal]/handle:w-1.5",
            "group-data-[orientation=vertical]/handle:h-1.5 group-data-[orientation=vertical]/handle:w-7",
            "group-hover/handle:scale-108 group-hover/handle:from-[#55555d] group-hover/handle:to-[#36363c]",
            "group-data-dragging/handle:scale-112 group-data-dragging/handle:from-fg-1 group-data-dragging/handle:to-fg-1",
            "group-data-dragging/handle:shadow-[0_0_14px_rgb(255_255_255/0.45)]",
            "group-focus-visible/handle:shadow-[0_0_0_2px_var(--ink-0),0_0_0_4px_rgb(74_163_255/0.55)]",
            "group-data-disabled/handle:opacity-30"
          )}
        />
      )}
    </UIResizableHandle>
  )
}
