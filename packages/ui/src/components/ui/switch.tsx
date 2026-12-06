import { Switch as UISwitch, SwitchThumb as UISwitchThumb } from "@ui-sdk/react/switch"
import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

export const switchVariants = cva(
  [
    "group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full border-0 bg-ink-5 p-0.5",
    "shadow-[inset_0_0_0_1px_var(--line-2)]",
    "transition-[background-color,box-shadow] duration-(--duration-base) ease-glide",
    "hover:not-data-disabled:not-data-readonly:not-data-checked:bg-[#333b3e]",
    "focus-visible:focus-ring",
    "data-invalid:shadow-[inset_0_0_0_1px_rgb(255_97_102/0.7)]",
    "data-disabled:cursor-not-allowed data-disabled:bg-ink-2 data-disabled:shadow-[inset_0_0_0_1px_var(--line-1)]",
    "data-readonly:cursor-default"
  ],
  {
    variants: {
      tone: {
        /** Active blue: something is on. */
        active: [
          "data-checked:bg-active hover:data-checked:not-data-disabled:bg-[#5cadff]",
          "data-checked:shadow-none",
          "data-disabled:data-checked:bg-[#1b3550] data-readonly:data-checked:bg-[#2c5f94]"
        ],
        /** Deny red: a switch that blocks, like a kill switch for an agent. */
        deny: [
          "data-checked:bg-deny",
          "data-checked:shadow-none",
          "data-disabled:data-checked:bg-[#4a2023] data-readonly:data-checked:bg-[#94393d]"
        ]
      },
      size: {
        sm: "h-4 w-7 [--thumb:12px] [--travel:12px]",
        md: "h-5 w-9 [--thumb:16px] [--travel:16px]",
        lg: "h-6 w-11 [--thumb:20px] [--travel:20px]"
      }
    },
    defaultVariants: { tone: "active", size: "md" }
  }
)

export interface SwitchProps
  extends Omit<ComponentProps<typeof UISwitch>, "className">, VariantProps<typeof switchVariants>
{
  readonly className?: string | undefined
}

/**
 * Namera's switch, on ui-sdk's Switch. The thumb springs across and stretches while pressed. `tone="deny"` for
 * switches that block.
 */
export function Switch({ className, tone, size, children, ...props }: SwitchProps) {
  return (
    <UISwitch {...props} className={cn(switchVariants({ tone, size }), className)}>
      {children ?? <SwitchThumb />}
    </UISwitch>
  )
}

export function SwitchThumb({ className, ...props }: Omit<ComponentProps<typeof UISwitchThumb>, "className"> & {
  readonly className?: string | undefined
}) {
  return (
    <UISwitchThumb
      {...props}
      className={cn(
        "block size-(--thumb) rounded-full bg-white",
        "shadow-[0_1px_2px_rgb(0_0_0/0.4)]",
        "transition-[translate,width,background-color] duration-[420ms,220ms,160ms] ease-spring",
        "data-checked:translate-x-(--travel)",
        "group-active/switch:group-not-data-disabled/switch:w-[calc(var(--thumb)+5px)]",
        "group-active/switch:group-not-data-disabled/switch:data-checked:translate-x-[calc(var(--travel)-5px)]",
        "rtl:data-checked:-translate-x-(--travel)",
        "group-data-disabled/switch:bg-fg-4 group-data-disabled/switch:shadow-none",
        "group-data-disabled/switch:data-checked:bg-fg-3",
        className
      )}
    />
  )
}
