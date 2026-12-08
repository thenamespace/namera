import {
  Toolbar as UIToolbar,
  ToolbarButton as UIToolbarButton,
  ToolbarGroup as UIToolbarGroup,
  ToolbarInput as UIToolbarInput,
  ToolbarLink as UIToolbarLink,
  ToolbarSeparator as UIToolbarSeparator
} from "@ui-sdk/react/toolbar"
import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

export { createToolbarController } from "@ui-sdk/react/toolbar"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }

/** A floating opaque bar with one tab stop; arrow keys move along it. Give it an `aria-label`. */
export function Toolbar({ className, ...props }: Styled<ComponentProps<typeof UIToolbar>>) {
  return (
    <UIToolbar
      {...props}
      className={cn(
        "inline-flex flex-nowrap items-center gap-0.5 rounded-2xl p-1 data-[orientation=vertical]:flex-col",
        "bg-ink-1 shadow-(--shadow-lift-2) data-disabled:opacity-60",
        // Toggles join the toolbar on their own; give them the toolbar's item look.
        "[&_[data-slot=toggle]]:h-8 [&_[data-slot=toggle]]:min-w-8 [&_[data-slot=toggle]]:rounded-[10px]",
        "[&_[data-slot=toggle][data-pressed]]:bg-ink-4 [&_[data-slot=toggle][data-pressed]]:text-fg-1",
        className
      )}
    />
  )
}

const toolbarItemVariants = cva(
  [
    "inline-flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-[7px] rounded-[10px] border-0 bg-transparent px-2.5",
    "font-sans text-[13px] leading-none font-medium tracking-[-0.01em] text-fg-2 no-underline [&_svg]:size-[15px]",
    "transition-[color,background-color,box-shadow,scale] duration-(--duration-fast) ease-press",
    "hover:not-data-disabled:bg-ink-3 hover:not-data-disabled:text-fg-1 active:not-data-disabled:scale-95 active:duration-75",
    "focus-visible:focus-ring",
    "data-disabled:cursor-not-allowed data-disabled:opacity-35 has-[>svg:only-child]:w-8 has-[>svg:only-child]:px-0"
  ],
  {
    variants: {
      tone: {
        default: "",
        primary: [
          "control-primary font-semibold hover:not-data-disabled:bg-[#e6e6e6] hover:not-data-disabled:text-black"
        ],
        danger: "text-[#ff8a8e] hover:not-data-disabled:bg-deny/12 hover:not-data-disabled:text-[#ffb3b6]"
      }
    },
    defaultVariants: { tone: "default" }
  }
)

export function ToolbarButton(
  { className, tone, ...props }:
    & Styled<ComponentProps<typeof UIToolbarButton>>
    & VariantProps<typeof toolbarItemVariants>
) {
  return <UIToolbarButton {...props} className={cn(toolbarItemVariants({ tone }), className)} />
}

export function ToolbarLink({ className, ...props }: Styled<ComponentProps<typeof UIToolbarLink>>) {
  return <UIToolbarLink {...props} className={cn(toolbarItemVariants(), className)} />
}

export function ToolbarInput({ className, ...props }: Styled<ComponentProps<typeof UIToolbarInput>>) {
  return (
    <UIToolbarInput
      {...props}
      className={cn(
        "h-8 w-[200px] rounded-[10px] border-0 bg-control px-2.5 font-sans text-[13px] text-fg-1 outline-none",
        "shadow-[inset_0_0_0_1px_var(--line-2)] transition-shadow duration-(--duration-fast) placeholder:text-fg-4",
        "focus-visible:shadow-[inset_0_0_0_1px_var(--line-3),0_0_0_3px_rgb(202_236_255/0.1)]",
        className
      )}
    />
  )
}

export function ToolbarGroup({ className, ...props }: Styled<ComponentProps<typeof UIToolbarGroup>>) {
  return <UIToolbarGroup {...props} className={cn("flex items-center gap-0.5", className)} />
}

export function ToolbarSeparator({ className, ...props }: Styled<ComponentProps<typeof UIToolbarSeparator>>) {
  return (
    <UIToolbarSeparator
      {...props}
      className={cn(
        "mx-1 my-1.5 w-px self-stretch bg-line-2",
        "data-[orientation=horizontal]:mx-1.5 data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-auto",
        className
      )}
    />
  )
}
