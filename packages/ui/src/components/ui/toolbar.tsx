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

/** A floating glass bar with one tab stop; arrow keys move along it. Give it an `aria-label`. */
export function Toolbar({ className, ...props }: Styled<ComponentProps<typeof UIToolbar>>) {
  return (
    <UIToolbar
      {...props}
      className={cn(
        "inline-flex flex-nowrap items-center gap-0.5 rounded-[14px] p-1 data-[orientation=vertical]:flex-col",
        "bg-[linear-gradient(180deg,rgb(28_28_32/0.95),rgb(15_15_17/0.97))] backdrop-blur-[20px] backdrop-saturate-150",
        "shadow-[var(--shadow-lift-2),inset_0_1px_0_rgb(255_255_255/0.06)] data-disabled:opacity-60",
        // Toggles join the toolbar on their own; give them the toolbar's item look.
        "[&_[data-slot=toggle]]:h-8 [&_[data-slot=toggle]]:min-w-8 [&_[data-slot=toggle]]:rounded-[10px]",
        "[&_[data-slot=toggle][data-pressed]]:bg-linear-to-b [&_[data-slot=toggle][data-pressed]]:from-white/10 [&_[data-slot=toggle][data-pressed]]:to-white/5.5 [&_[data-slot=toggle][data-pressed]]:text-fg-1",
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
    "hover:not-data-disabled:bg-white/6 hover:not-data-disabled:text-fg-1 active:not-data-disabled:scale-95 active:duration-75",
    "focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_1px_rgb(74_163_255/0.75),0_0_0_3px_rgb(74_163_255/0.2)]",
    "data-disabled:cursor-not-allowed data-disabled:opacity-35 has-[>svg:only-child]:w-8 has-[>svg:only-child]:px-0"
  ],
  {
    variants: {
      tone: {
        default: "",
        primary: [
          "bg-linear-to-b from-white to-[#dcdcdf] text-[#0b0b0c] shadow-[inset_0_1px_0_#fff,0_1px_2px_rgb(0_0_0/0.6)]",
          "hover:not-data-disabled:from-white hover:not-data-disabled:to-[#ececee] hover:not-data-disabled:text-[#0b0b0c]"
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
        "h-8 w-[200px] rounded-[10px] border-0 bg-black/35 px-2.5 font-sans text-[13px] text-fg-1 outline-none",
        "shadow-[inset_0_0_0_0.75px_var(--line-2)] transition-shadow duration-(--duration-fast) placeholder:text-fg-4",
        "focus-visible:shadow-[inset_0_0_0_1px_rgb(74_163_255/0.7),0_0_0_3px_rgb(74_163_255/0.18)]",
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
        "mx-1 my-1.5 w-[0.75px] self-stretch bg-line-2",
        "data-[orientation=horizontal]:mx-1.5 data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-[0.75px] data-[orientation=horizontal]:w-auto",
        className
      )}
    />
  )
}
