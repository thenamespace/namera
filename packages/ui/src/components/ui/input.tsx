import { Input as UIInput, InputClear as UIInputClear, InputGroup as UIInputGroup } from "@ui-sdk/react/input"
import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

/**
 * The text-entry box every field shares: ink fill, a 0.75px hairline, an inner top shadow. Focus brightens the
 * hairline and adds a soft blue ring; invalid turns the hairline red. `focus: "within"` is for boxes that hold a
 * focusable control (groups, segmented date and time inputs), so a focused button inside keeps its own ring.
 */
export const inputBoxVariants = cva(
  [
    "[--edge:inset_0_0_0_0.75px_var(--line-2)] [--ring:0_0_0_0_transparent]",
    "w-full min-w-0 border-0 bg-ink-2 font-sans text-fg-1 tracking-[-0.005em] caret-active outline-none",
    "shadow-[var(--edge),inset_0_1px_2px_rgb(0_0_0/0.55),inset_0_6px_10px_-8px_rgb(0_0_0/0.6),0_1px_0_rgb(255_255_255/0.035),var(--ring)]",
    "transition-[box-shadow,background-color] duration-(--duration-fast) ease-glide",
    "placeholder:text-fg-4 selection:bg-active/30",
    "hover:[--edge:inset_0_0_0_0.75px_var(--line-3)]"
  ],
  {
    variants: {
      size: {
        sm: "h-8 rounded-[10px] px-2.5 text-[13px]",
        md: "h-[38px] rounded-xl px-3 text-sm",
        lg: "h-11 rounded-[14px] px-3.5 text-[15px]"
      },
      focus: {
        self: [
          "focus-visible:outline-none focus-visible:[--edge:inset_0_0_0_1px_rgb(150_200_255/0.62)] focus-visible:[--ring:0_0_0_3px_rgb(74_163_255/0.2)]",
          "aria-invalid:[--edge:inset_0_0_0_1px_rgb(255_97_102/0.62)] data-invalid:[--edge:inset_0_0_0_1px_rgb(255_97_102/0.62)]",
          "aria-invalid:focus-visible:[--ring:0_0_0_3px_rgb(255_97_102/0.16)] data-invalid:focus-visible:[--ring:0_0_0_3px_rgb(255_97_102/0.16)]",
          "disabled:cursor-not-allowed disabled:bg-ink-1 disabled:text-fg-4 disabled:shadow-[inset_0_0_0_0.75px_var(--line-1)]",
          "read-only:not-disabled:bg-transparent read-only:not-disabled:text-fg-2 read-only:not-disabled:shadow-[inset_0_0_0_0.75px_var(--line-2)]"
        ],
        within: [
          "has-focus-visible:[--edge:inset_0_0_0_1px_rgb(150_200_255/0.62)] has-focus-visible:[--ring:0_0_0_3px_rgb(74_163_255/0.2)]",
          "has-aria-invalid:[--edge:inset_0_0_0_1px_rgb(255_97_102/0.62)] data-invalid:[--edge:inset_0_0_0_1px_rgb(255_97_102/0.62)]",
          "has-aria-invalid:has-focus-visible:[--ring:0_0_0_3px_rgb(255_97_102/0.16)]",
          "has-disabled:cursor-not-allowed has-disabled:bg-ink-1 has-disabled:text-fg-4 has-disabled:shadow-[inset_0_0_0_0.75px_var(--line-1)]",
          "data-disabled:cursor-not-allowed data-disabled:bg-ink-1 data-disabled:text-fg-4 data-disabled:shadow-[inset_0_0_0_0.75px_var(--line-1)]",
          "data-readonly:bg-transparent data-readonly:shadow-[inset_0_0_0_0.75px_var(--line-2)]"
        ]
      }
    },
    defaultVariants: { size: "md", focus: "self" }
  }
)

export type InputSize = NonNullable<VariantProps<typeof inputBoxVariants>["size"]>

/** The inner control of a group: no box of its own, the group draws it. */
export const inputControlClass =
  "h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-fg-1 shadow-none outline-none placeholder:text-fg-4 disabled:text-fg-4 focus-visible:outline-none"

export interface InputProps extends Omit<ComponentProps<typeof UIInput>, "className" | "size"> {
  readonly className?: string | undefined
  readonly size?: InputSize
  /** Marks the input invalid outside a Field; inside one, the Field decides. */
  readonly invalid?: boolean
  /** Icon or text before the value. Wraps the input in an InputGroup. */
  readonly leading?: ReactNode
  /** Icon, text or button after the value. Wraps the input in an InputGroup. */
  readonly trailing?: ReactNode
}

/** Namera's text input, on ui-sdk's Input. Sizes sm, md (default), lg; `leading` / `trailing` adornments. */
export function Input({ className, size = "md", invalid, leading, trailing, ...props }: InputProps) {
  const invalidProps = invalid === true ? { "aria-invalid": true } : {}
  if (leading === undefined && trailing === undefined) {
    return <UIInput {...props} {...invalidProps} className={cn(inputBoxVariants({ size }), className)} />
  }
  return (
    <InputGroup size={size} className={className}>
      {leading !== undefined && <InputAddon>{leading}</InputAddon>}
      <UIInput {...props} {...invalidProps} className={inputControlClass} />
      {trailing !== undefined && <InputAddon>{trailing}</InputAddon>}
    </InputGroup>
  )
}

export interface InputGroupProps extends Omit<ComponentProps<typeof UIInputGroup>, "className"> {
  readonly className?: string | undefined
  readonly size?: InputSize
}

/** A box around an Input with icons, text or buttons beside it; presses on its text focus the input. */
export function InputGroup({ className, size = "md", ...props }: InputGroupProps) {
  return (
    <UIInputGroup
      {...props}
      data-size={size}
      className={cn(
        inputBoxVariants({ size, focus: "within" }),
        "flex items-center gap-2 text-fg-3 has-data-[slot=input-clear]:pe-1.5",
        "[&>[data-slot=input]]:h-full [&>[data-slot=input]]:min-w-0 [&>[data-slot=input]]:flex-1 [&>[data-slot=input]]:rounded-none",
        "[&>[data-slot=input]]:bg-transparent [&>[data-slot=input]]:px-0 [&>[data-slot=input]]:shadow-none",
        className
      )}
    />
  )
}

/** Text or an icon beside the input in a group. */
export function InputAddon({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="input-addon"
      {...props}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-[13.5px] whitespace-nowrap text-fg-3 [&_svg]:size-[15px]",
        className
      )}
    />
  )
}

export interface InputClearProps extends Omit<ComponentProps<typeof UIInputClear>, "className"> {
  readonly className?: string | undefined
}

/** Empties the input in its group. Pass an icon as children and an `aria-label`. */
export function InputClear({ className, ...props }: InputClearProps) {
  return (
    <UIInputClear
      {...props}
      className={cn(
        "inline-grid size-6 shrink-0 cursor-pointer place-items-center rounded-[7px] text-fg-3 [&_svg]:size-[13px]",
        "transition-[color,background-color,opacity,scale] duration-(--duration-fast) ease-spring",
        "hover:bg-white/6 hover:text-fg-1 active:scale-90 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--active)]",
        className
      )}
    />
  )
}
