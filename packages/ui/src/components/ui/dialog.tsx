import { Cancel01Icon } from "@hugeicons/core-free-icons"
import {
  DialogBackdrop as UIDialogBackdrop,
  DialogClose as UIDialogClose,
  DialogContent as UIDialogContent,
  DialogDescription as UIDialogDescription,
  DialogTitle as UIDialogTitle
} from "@ui-sdk/react/dialog"
import type { ComponentProps, ReactNode } from "react"
import { Icon } from "../../icons/icon.tsx"
import { cn } from "../../lib/cn.ts"

export { createDialogController, Dialog, DialogClose, DialogShortcut, DialogTrigger } from "@ui-sdk/react/dialog"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }
type Slotted<T> = Omit<T, "className" | "children"> & { readonly className?: string; readonly children?: ReactNode }

/** The dim behind a dialog or alert dialog. */
export const backdropClass = [
  "fixed inset-0 bg-black/56 backdrop-blur-[6px]",
  "transition-opacity duration-(--duration-slow) ease-glide",
  "data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--duration-fast) data-ending-style:ease-exit"
].join(" ")

/**
 * The centred glass panel shared by Dialog and AlertDialog. A dialog with another open above it (`--dialog-stack`)
 * dims and steps back, like a card behind a card. Presented as a sheet, the sheet's own drag replaces the scale-in.
 */
export const dialogPanelClass = [
  "fixed inset-0 m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-[min(440px,calc(100%-32px))] flex-col gap-4",
  "overflow-y-auto overscroll-contain rounded-[22px] border-0 p-6 outline-none [scrollbar-width:thin]",
  "font-body text-sm leading-[1.55] text-fg-2",
  "bg-[linear-gradient(180deg,rgb(30_30_34/0.9),rgb(15_15_17/0.94))] backdrop-blur-[24px] backdrop-saturate-150",
  "shadow-[var(--shadow-lift-3),inset_0_1px_0_rgb(255_255_255/0.07),0_0_80px_-20px_rgb(255_255_255/0.06)]",
  "[scale:calc(1-var(--dialog-stack,0)*0.04)] [translate:0_calc(var(--dialog-stack,0)*-14px)]",
  "brightness-[calc(1-min(var(--dialog-stack,0),1)*0.4)]",
  "[transition:opacity_var(--duration-base)_var(--ease-glide),scale_var(--duration-slow)_var(--ease-spring),translate_var(--duration-slow)_var(--ease-spring),filter_var(--duration-base)_var(--ease-glide)]",
  "not-data-[presentation=sheet]:data-starting-style:scale-96 not-data-[presentation=sheet]:data-starting-style:opacity-0 not-data-[presentation=sheet]:data-starting-style:blur-[4px]",
  "not-data-[presentation=sheet]:data-ending-style:scale-98 not-data-[presentation=sheet]:data-ending-style:opacity-0 not-data-[presentation=sheet]:data-ending-style:blur-[2px]",
  "data-ending-style:duration-(--duration-fast) data-ending-style:ease-exit",
  "data-[presentation=sheet]:inset-auto data-[presentation=sheet]:my-0 data-[presentation=sheet]:w-full",
  "data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:rounded-t-3xl data-[presentation=sheet]:pb-[max(24px,env(safe-area-inset-bottom))]"
].join(" ")

export const dialogTitleClass =
  "m-0 font-sans text-lg leading-[1.3] font-medium tracking-[-0.02em] text-balance text-fg-1"

export const dialogDescriptionClass = "m-0 text-sm leading-[1.55] text-pretty text-fg-2"

/** A quiet icon button: the dialog's corner close, a drawer's close. */
export const closeButtonClass = [
  "grid size-[30px] cursor-pointer place-items-center rounded-[9px] border-0 bg-transparent p-0 text-fg-3",
  "transition-colors duration-(--duration-fast) hover:bg-white/6 hover:text-fg-1",
  "focus-visible:outline-none focus-visible:focus-ring"
].join(" ")

export function DialogBackdrop({ className, ...props }: Styled<ComponentProps<typeof UIDialogBackdrop>>) {
  return <UIDialogBackdrop {...props} className={cn(backdropClass, className)} />
}

export interface DialogContentProps extends Slotted<ComponentProps<typeof UIDialogContent>> {
  /** Renders the dimmed backdrop with the panel. Default `true`. */
  readonly backdrop?: boolean
  /** Shows the corner close button. Default `true`. */
  readonly showClose?: boolean
}

/** The panel, with its backdrop and a corner close button unless turned off. */
export function DialogContent(
  { className, children, backdrop = true, showClose = true, ...props }: DialogContentProps
) {
  return (
    <>
      {backdrop && <DialogBackdrop />}
      <UIDialogContent {...props} className={cn(dialogPanelClass, className)}>
        {children}
        {showClose && (
          <UIDialogClose aria-label="Close" className={cn(closeButtonClass, "absolute top-3.5 right-3.5")}>
            <Icon icon={Cancel01Icon} size={16} />
          </UIDialogClose>
        )}
      </UIDialogContent>
    </>
  )
}

/** Title and description, kept clear of the corner close button. */
export function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="dialog-header" {...props} className={cn("grid gap-1.5 pr-8", className)} />
}

/** Actions, right-aligned; a lone secondary action can sit left with `mr-auto`. */
export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      {...props}
      className={cn("mt-1 flex flex-wrap items-center justify-end gap-2", className)}
    />
  )
}

export function DialogTitle({ className, ...props }: Styled<ComponentProps<typeof UIDialogTitle>>) {
  return <UIDialogTitle {...props} className={cn(dialogTitleClass, className)} />
}

export function DialogDescription({ className, ...props }: Styled<ComponentProps<typeof UIDialogDescription>>) {
  return <UIDialogDescription {...props} className={cn(dialogDescriptionClass, className)} />
}
