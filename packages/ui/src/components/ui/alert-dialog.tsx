import {
  AlertDialogBackdrop as UIAlertDialogBackdrop,
  AlertDialogClose as UIAlertDialogClose,
  AlertDialogContent as UIAlertDialogContent,
  AlertDialogDescription as UIAlertDialogDescription,
  AlertDialogTitle as UIAlertDialogTitle
} from "@ui-sdk/react/alert-dialog"
import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { Button, type ButtonProps } from "./button.tsx"
import { backdropClass, dialogDescriptionClass, dialogPanelClass, dialogTitleClass } from "./dialog.tsx"

export {
  AlertDialog,
  AlertDialogShortcut,
  AlertDialogTrigger,
  confirm,
  createAlertDialogController,
  createConfirm
} from "@ui-sdk/react/alert-dialog"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }

/** Darker than a dialog's: it asks for a decision, not a glance. */
export function AlertDialogBackdrop({ className, ...props }: Styled<ComponentProps<typeof UIAlertDialogBackdrop>>) {
  return <UIAlertDialogBackdrop {...props} className={cn(backdropClass, "bg-black/68", className)} />
}

export interface AlertDialogContentProps extends Styled<ComponentProps<typeof UIAlertDialogContent>> {
  /** Renders the dimmed backdrop with the panel. Default `true`. */
  readonly backdrop?: boolean
}

/**
 * The question. It has no corner close and ignores outside presses, so it ends only with an answer or Escape,
 * which answers Cancel. Focus starts on the first `AlertDialogCancel`.
 */
export function AlertDialogContent({ className, backdrop = true, ...props }: AlertDialogContentProps) {
  return (
    <>
      {backdrop && <AlertDialogBackdrop />}
      <UIAlertDialogContent {...props} className={cn(dialogPanelClass, className)} />
    </>
  )
}

export function AlertDialogHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="alert-dialog-header" {...props} className={cn("grid gap-1.5", className)} />
}

export function AlertDialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      {...props}
      className={cn("mt-1 flex flex-wrap items-center justify-end gap-2", className)}
    />
  )
}

const mediaVariants = cva(
  [
    "grid size-10 shrink-0 place-items-center rounded-xl text-fg-1 [&_svg]:size-[18px]",
    "bg-linear-to-b from-white/8 to-white/2 shadow-[inset_0_0_0_0.75px_var(--line-2),inset_0_1px_0_rgb(255_255_255/0.08)]"
  ],
  {
    variants: {
      tone: {
        default: "",
        deny: [
          "bg-[radial-gradient(120%_120%_at_50%_0%,rgb(255_97_102/0.22),rgb(255_97_102/0.04))] text-deny",
          "shadow-[inset_0_0_0_0.75px_rgb(255_97_102/0.3),0_0_30px_-6px_rgb(255_97_102/0.45)]"
        ],
        allow: [
          "bg-[radial-gradient(120%_120%_at_50%_0%,rgb(61_220_151/0.2),rgb(61_220_151/0.03))] text-allow",
          "shadow-[inset_0_0_0_0.75px_rgb(61_220_151/0.3),0_0_30px_-6px_rgb(61_220_151/0.4)]"
        ]
      }
    },
    defaultVariants: { tone: "default" }
  }
)

/** An icon disc above the question; `tone="deny"` for anything that can't be undone. */
export function AlertDialogMedia(
  { className, tone, ...props }: ComponentProps<"div"> & VariantProps<typeof mediaVariants>
) {
  return (
    <div
      data-slot="alert-dialog-media"
      aria-hidden="true"
      {...props}
      className={cn(mediaVariants({ tone }), className)}
    />
  )
}

export function AlertDialogTitle({ className, ...props }: Styled<ComponentProps<typeof UIAlertDialogTitle>>) {
  return <UIAlertDialogTitle {...props} className={cn(dialogTitleClass, className)} />
}

export function AlertDialogDescription(
  { className, ...props }: Styled<ComponentProps<typeof UIAlertDialogDescription>>
) {
  return <UIAlertDialogDescription {...props} className={cn(dialogDescriptionClass, className)} />
}

type CloseProps = Omit<ComponentProps<typeof UIAlertDialogClose>, "render" | "className"> & {
  readonly className?: string
  readonly variant?: ButtonProps["variant"]
  readonly size?: ButtonProps["size"]
}

/**
 * The agreeing answer, closing with `value="confirm"` (what `createConfirm()` resolves `true` for). An `action`
 * returning a promise keeps the dialog open, with the button pending, until it settles.
 */
export function AlertDialogAction({ variant = "primary", size, className, ...props }: CloseProps) {
  return (
    <UIAlertDialogClose
      value="confirm"
      {...props}
      render={<Button variant={variant} size={size} className={cn(className)} />}
    />
  )
}

/** The way out. Escape does the same. */
export function AlertDialogCancel({ variant = "ghost", size, className, ...props }: CloseProps) {
  return (
    <UIAlertDialogClose
      value="cancel"
      {...props}
      render={<Button variant={variant} size={size} className={cn(className)} />}
    />
  )
}
