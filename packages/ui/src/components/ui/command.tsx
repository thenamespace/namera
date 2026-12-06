import { Search01Icon } from "@hugeicons/core-free-icons"
import {
  Command as UICommand,
  CommandEmpty as UICommandEmpty,
  CommandGroupLabel as UICommandGroupLabel,
  CommandInput as UICommandInput,
  CommandItem as UICommandItem,
  CommandItemIcon as UICommandItemIcon,
  CommandItemText as UICommandItemText,
  CommandList as UICommandList,
  CommandSeparator as UICommandSeparator,
  CommandShortcut as UICommandShortcut,
  CommandStatus as UICommandStatus
} from "@ui-sdk/react/command"
import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from "@ui-sdk/react/dialog"
import { useShortcut } from "@ui-sdk/react/shortcuts"
import { type ComponentProps, type ReactNode, useState } from "react"
import { Icon } from "../../icons/icon.tsx"
import { cn } from "../../lib/cn.ts"
import { keyCap } from "../../lib/overlay.ts"
import { backdropClass, dialogPanelClass } from "./dialog.tsx"

export { CommandGroup, CommandPage, createCommandController } from "@ui-sdk/react/command"
export type { CommandData } from "@ui-sdk/react/command"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }

/** The ⌘K palette: a search field over a list of actions, with pages for deeper choices. */
export function Command({ className, ...props }: Styled<ComponentProps<typeof UICommand>>) {
  return (
    <UICommand
      {...props}
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-[18px] font-sans text-sm text-fg-2",
        "bg-[linear-gradient(180deg,rgb(28_28_32/0.92),rgb(16_16_18/0.94))] backdrop-blur-[24px] backdrop-saturate-150",
        "shadow-[var(--shadow-lift-3),inset_0_1px_0_rgb(255_255_255/0.06)]",
        className
      )}
    />
  )
}

export interface CommandInputProps extends Styled<ComponentProps<typeof UICommandInput>> {
  /** Before the field: a search glyph by default, or the current page's crumb. */
  readonly leading?: ReactNode
  /** After the field, like an `esc` hint. */
  readonly trailing?: ReactNode
}

/** The search row. Give the input an `aria-label`. */
export function CommandInput({ className, leading, trailing, ...props }: CommandInputProps) {
  return (
    <div
      data-slot="command-input-row"
      className="flex h-14 shrink-0 items-center gap-3 border-b-[0.75px] border-line-1 ps-[18px] pe-4 text-fg-3"
    >
      {leading ?? <Icon icon={Search01Icon} size={16} className="shrink-0 text-fg-2" />}
      <UICommandInput
        {...props}
        className={cn(
          "h-full min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-[15.5px] tracking-[-0.01em] text-fg-1",
          "outline-none placeholder:text-fg-4 focus-visible:outline-none",
          className
        )}
      />
      {trailing}
    </div>
  )
}

/** A badge for the page the palette is on, as the input's `leading`. */
export function CommandCrumb({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="command-crumb"
      {...props}
      className={cn(
        "inline-grid h-6 shrink-0 place-items-center rounded-[7px] bg-white/7 px-2 text-xs leading-none font-medium text-fg-1",
        "shadow-[inset_0_0_0_0.75px_var(--line-2)]",
        className
      )}
    />
  )
}

export function CommandList({ className, ...props }: Styled<ComponentProps<typeof UICommandList>>) {
  return (
    <UICommandList
      {...props}
      className={cn(
        "max-h-[min(56vh,420px)] scroll-py-2 overflow-y-auto overscroll-contain px-2 pt-1.5 pb-2 outline-none",
        "[scrollbar-color:var(--ink-5)_transparent] [scrollbar-width:thin]",
        className
      )}
    />
  )
}

/** Shown while nothing matches or results load. Keep it outside the list. */
export function CommandEmpty({ className, ...props }: Styled<ComponentProps<typeof UICommandEmpty>>) {
  return (
    <UICommandEmpty
      {...props}
      className={cn(
        "hidden px-4 py-8 text-center text-[13.5px] text-fg-3 data-empty:block data-loading:block",
        className
      )}
    />
  )
}

export function CommandStatus({ className, ...props }: Styled<ComponentProps<typeof UICommandStatus>>) {
  return <UICommandStatus {...props} className={cn("sr-only", className)} />
}

export function CommandGroupLabel({ className, ...props }: Styled<ComponentProps<typeof UICommandGroupLabel>>) {
  return (
    <UICommandGroupLabel
      {...props}
      className={cn(
        "px-2.5 pt-3 pb-1.5 font-mono text-[11px] leading-none font-medium tracking-[0.08em] text-fg-4 uppercase",
        className
      )}
    />
  )
}

/** A command. The highlighted one runs on Enter; `data-danger` paints a destructive one red. */
export function CommandItem({ className, ...props }: Styled<ComponentProps<typeof UICommandItem>>) {
  return (
    <UICommandItem
      {...props}
      className={cn(
        "group/command-item flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 select-none outline-none",
        "text-sm leading-[1.3] text-fg-2 transition-colors duration-(--duration-instant)",
        "data-highlighted:bg-white/6 data-highlighted:text-fg-1 data-highlighted:shadow-[inset_0_0_0_0.75px_var(--line-1)]",
        "data-danger:text-[#ff8a8e] data-danger:data-highlighted:bg-deny/12 data-danger:data-highlighted:shadow-[inset_0_0_0_0.75px_rgb(255_97_102/0.2)]",
        "data-disabled:cursor-not-allowed data-disabled:opacity-40 data-pending:opacity-70",
        className
      )}
    />
  )
}

/** A small tile for the command's icon. */
export function CommandItemIcon({ className, ...props }: Styled<ComponentProps<typeof UICommandItemIcon>>) {
  return (
    <UICommandItemIcon
      {...props}
      className={cn(
        "grid size-[26px] shrink-0 place-items-center rounded-lg bg-white/4 text-fg-3 shadow-[inset_0_0_0_0.75px_var(--line-2)]",
        "transition-colors duration-(--duration-instant) [&_svg]:size-3.5",
        "group-data-highlighted/command-item:bg-white/8 group-data-highlighted/command-item:text-fg-1",
        "group-data-danger/command-item:text-[#ff8a8e]",
        className
      )}
    />
  )
}

/** The label, with the letters the search matched underlined. */
export function CommandItemText({ className, ...props }: Styled<ComponentProps<typeof UICommandItemText>>) {
  return (
    <UICommandItemText
      {...props}
      className={cn(
        "min-w-0 flex-1 truncate",
        "[&_mark]:bg-transparent [&_mark]:text-fg-1 [&_mark]:underline [&_mark]:decoration-white/35 [&_mark]:underline-offset-3",
        className
      )}
    />
  )
}

/** The command's `shortcut`, as `⌘P` on Apple platforms and `Ctrl+P` elsewhere. */
export function CommandShortcut({ className, ...props }: Styled<ComponentProps<typeof UICommandShortcut>>) {
  return (
    <UICommandShortcut
      {...props}
      className={cn("ms-auto ps-4 text-xs leading-none tracking-[0.04em] text-fg-4", className)}
    />
  )
}

export function CommandSeparator({ className, ...props }: Styled<ComponentProps<typeof UICommandSeparator>>) {
  return <UICommandSeparator {...props} className={cn("-mx-2 my-1.5 h-[0.75px] bg-line-1", className)} />
}

/** The strip of key hints under the list. */
export function CommandFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="command-footer"
      {...props}
      className={cn(
        "flex h-10 shrink-0 items-center gap-[18px] border-t-[0.75px] border-line-1 px-4 text-xs leading-none text-fg-3",
        className
      )}
    />
  )
}

/** One hint: key caps, then what they do. */
export function CommandHint({ keys, children, className }: {
  readonly keys: ReadonlyArray<string>
  readonly children?: ReactNode
  readonly className?: string
}) {
  return (
    <span data-slot="command-hint" className={cn("inline-flex items-center gap-[5px] whitespace-nowrap", className)}>
      {keys.map((key) => <kbd key={key} className={keyCap}>{key}</kbd>)}
      {children}
    </span>
  )
}

export interface CommandDialogProps {
  readonly open?: boolean
  readonly defaultOpen?: boolean
  readonly onOpenChange?: (open: boolean) => void
  /** The keys that toggle the palette from anywhere. Default `mod+k`: ⌘K on Apple platforms, Ctrl+K elsewhere. */
  readonly shortcut?: string
  /** Names the dialog for screen readers. */
  readonly title?: string
  readonly className?: string
  readonly children?: ReactNode
}

/**
 * The palette in a dialog, 12vh from the top. Put a `Command` inside and close the dialog from its `onAction`.
 * The dialog handles Escape, outside presses and returning focus.
 */
export function CommandDialog(
  { open, defaultOpen = false, onOpenChange, shortcut = "mod+k", title = "Command palette", className, children }:
    CommandDialogProps
) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen)
  const isOpen = open ?? uncontrolled
  const setOpen = (next: boolean) => {
    setUncontrolled(next)
    onOpenChange?.(next)
  }

  // Modal dialogs pause page shortcuts, so this only opens; Escape and outside presses close.
  useShortcut(shortcut, () => setOpen(true), { description: title })

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogBackdrop className={backdropClass} />
      <DialogContent
        className={cn(
          dialogPanelClass,
          "inset-x-0 top-[12vh] bottom-auto mx-auto mt-0 w-[min(640px,calc(100%-32px))] origin-top overflow-visible p-0",
          "bg-none shadow-none backdrop-blur-none backdrop-saturate-100",
          className
        )}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  )
}
