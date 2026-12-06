import { Cancel01Icon } from "@hugeicons/core-free-icons"
import {
  Drawer,
  DrawerBackdrop as UIDrawerBackdrop,
  DrawerClose,
  DrawerContent as UIDrawerContent,
  DrawerDescription as UIDrawerDescription,
  DrawerHandle as UIDrawerHandle,
  DrawerTitle as UIDrawerTitle,
  DrawerTrigger
} from "@ui-sdk/react/drawer"
import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps, ReactNode } from "react"
import { Icon } from "../../icons/icon.tsx"
import { cn } from "../../lib/cn.ts"
import { closeButtonClass, dialogDescriptionClass, dialogTitleClass } from "./dialog.tsx"

export { createDrawerController, DrawerOutlet, DrawerShortcut, sheetPhysics } from "@ui-sdk/react/drawer"
export { Drawer, DrawerClose, DrawerTrigger }

type Styled<T> = Omit<T, "className"> & { readonly className?: string }
type Slotted<T> = Omit<T, "className" | "children"> & { readonly className?: string; readonly children?: ReactNode }

/** The drawer drives its opacity from the drag; this only gives it a colour. */
export function DrawerBackdrop({ className, ...props }: Styled<ComponentProps<typeof UIDrawerBackdrop>>) {
  return (
    <UIDrawerBackdrop
      {...props}
      className={cn("fixed inset-0 bg-black/60 backdrop-blur-[4px] data-hidden:hidden", className)}
    />
  )
}

/*
 * The drawer places and slides the sheet with `translate`, so nothing here touches it. A sheet opened above this
 * one (`--drawer-stack`) pushes it back.
 */
const drawerContentVariants = cva(
  [
    "relative flex flex-col border-0 p-0 font-body text-sm leading-[1.55] text-fg-2 outline-none",
    "bg-[linear-gradient(180deg,rgb(30_30_34/0.9),rgb(15_15_17/0.94))] backdrop-blur-[24px] backdrop-saturate-150",
    "shadow-[var(--shadow-lift-3),inset_0_1px_0_rgb(255_255_255/0.07)]",
    "[scale:calc(1-var(--drawer-stack,0)*0.04)] transition-[scale] duration-(--duration-slow) ease-swift",
    "data-[side=left]:mr-auto data-[side=right]:ml-auto",
    "data-[side=left]:h-full data-[side=left]:w-[min(420px,calc(100vw-16px))]",
    "data-[side=right]:h-full data-[side=right]:w-[min(420px,calc(100vw-16px))]",
    "data-[side=bottom]:mx-auto data-[side=bottom]:h-fit data-[side=bottom]:max-h-[85dvh] data-[side=bottom]:w-full data-[side=bottom]:max-w-[560px]",
    "data-[side=bottom]:rounded-t-3xl data-[side=bottom]:pb-[env(safe-area-inset-bottom)]",
    "data-[side=top]:mx-auto data-[side=top]:h-fit data-[side=top]:max-h-[85dvh] data-[side=top]:w-full data-[side=top]:max-w-[560px] data-[side=top]:rounded-b-3xl",
    // Covers the gap a drag past the edge opens.
    "after:pointer-events-none after:absolute after:bg-ink-2 after:content-['']",
    "data-[side=bottom]:after:inset-x-0 data-[side=bottom]:after:top-full data-[side=bottom]:after:h-24",
    "data-[side=top]:after:inset-x-0 data-[side=top]:after:bottom-full data-[side=top]:after:h-24",
    "data-[side=left]:after:inset-y-0 data-[side=left]:after:right-full data-[side=left]:after:w-24",
    "data-[side=right]:after:inset-y-0 data-[side=right]:after:left-full data-[side=right]:after:w-24"
  ],
  {
    variants: {
      variant: {
        /** Side sheets float 8px off the edge with every corner round. */
        floating: [
          "data-[side=left]:my-2 data-[side=left]:ml-2 data-[side=left]:h-[calc(100%-16px)] data-[side=left]:rounded-[22px] data-[side=left]:after:hidden",
          "data-[side=right]:my-2 data-[side=right]:mr-2 data-[side=right]:h-[calc(100%-16px)] data-[side=right]:rounded-[22px] data-[side=right]:after:hidden"
        ],
        /** Side sheets sit flush against the edge. */
        attached: "data-[side=left]:rounded-r-[22px] data-[side=right]:rounded-l-[22px]"
      }
    },
    defaultVariants: { variant: "floating" }
  }
)

export interface DrawerContentProps
  extends Slotted<ComponentProps<typeof UIDrawerContent>>, VariantProps<typeof drawerContentVariants>
{
  /** Renders the backdrop with the sheet. Default `true`. */
  readonly backdrop?: boolean
  /** Shows a close button in the top corner. */
  readonly showClose?: boolean
}

/** The sheet. Its edge comes from `Drawer`'s `side`; size, corners and the overscroll cover follow it. */
export function DrawerContent(
  { className, children, variant, backdrop = true, showClose = false, ...props }: DrawerContentProps
) {
  return (
    <>
      {backdrop && <DrawerBackdrop />}
      <UIDrawerContent {...props} className={cn(drawerContentVariants({ variant }), className)}>
        {children}
        {showClose && (
          <DrawerClose aria-label="Close" className={cn(closeButtonClass, "absolute top-[18px] right-3.5 z-1")}>
            <Icon icon={Cancel01Icon} size={16} />
          </DrawerClose>
        )}
      </UIDrawerContent>
    </>
  )
}

/**
 * The grip on a bottom sheet. With snap points it is a button: a press moves to the next point, arrow keys,
 * Home and End pick one. Give it an `aria-label`.
 */
export function DrawerHandle({ className, ...props }: Styled<ComponentProps<typeof UIDrawerHandle>>) {
  return (
    <UIDrawerHandle
      {...props}
      className={cn(
        "group/handle relative block h-[22px] w-full shrink-0 cursor-grab border-0 bg-transparent p-0 outline-none",
        "in-data-dragging:cursor-grabbing",
        "before:absolute before:top-[9px] before:left-1/2 before:h-1 before:w-9 before:-translate-x-1/2 before:rounded-sm before:bg-white/18 before:content-['']",
        "before:transition-[background-color,width] before:duration-(--duration-base) before:ease-spring",
        "hover:before:w-11 hover:before:bg-white/32",
        "focus-visible:before:shadow-[0_0_0_2px_var(--ink-0),0_0_0_4px_rgb(74_163_255/0.55)]",
        className
      )}
    />
  )
}

/** A decorative grip, for a bottom sheet with one resting point. */
export function DrawerGrip({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-grip"
      aria-hidden="true"
      {...props}
      className={cn("mx-auto mt-[9px] mb-[9px] h-1 w-9 shrink-0 rounded-sm bg-white/18", className)}
    />
  )
}

export function DrawerHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      {...props}
      className={cn("grid shrink-0 gap-1 border-b-[0.75px] border-line-1 px-5 pt-5 pb-[18px] pr-14", className)}
    />
  )
}

/** The scrolling middle of the sheet. */
export function DrawerBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-body"
      {...props}
      className={cn("grid min-h-0 flex-1 content-start gap-5 overflow-y-auto p-5 [scrollbar-width:thin]", className)}
    />
  )
}

export function DrawerFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      {...props}
      className={cn(
        "flex shrink-0 items-center justify-end gap-2 border-t-[0.75px] border-line-1 px-5 pt-3.5 pb-[max(14px,env(safe-area-inset-bottom))]",
        className
      )}
    />
  )
}

export function DrawerTitle({ className, ...props }: Styled<ComponentProps<typeof UIDrawerTitle>>) {
  return <UIDrawerTitle {...props} className={cn(dialogTitleClass, "text-base", className)} />
}

export function DrawerDescription({ className, ...props }: Styled<ComponentProps<typeof UIDrawerDescription>>) {
  return <UIDrawerDescription {...props} className={cn(dialogDescriptionClass, "text-[13px] text-fg-3", className)} />
}

/** A side sheet: a Drawer from the right, with a close button. */
export function Sheet({ side = "right", ...props }: ComponentProps<typeof Drawer>) {
  return <Drawer side={side} {...props} />
}

export function SheetContent({ showClose = true, ...props }: DrawerContentProps) {
  return <DrawerContent showClose={showClose} {...props} />
}

export {
  DrawerBackdrop as SheetBackdrop,
  DrawerBody as SheetBody,
  DrawerClose as SheetClose,
  DrawerDescription as SheetDescription,
  DrawerFooter as SheetFooter,
  DrawerHeader as SheetHeader,
  DrawerTitle as SheetTitle,
  DrawerTrigger as SheetTrigger
}
