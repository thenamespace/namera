import { Switch as UISwitch, SwitchThumb as UISwitchThumb } from "@ui-sdk/react/switch"
import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

export const switchVariants = cva(
  [
    "group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full border-0 bg-ink-4 p-0.5",
    "shadow-[inset_0_0_0_0.75px_var(--line-2),inset_0_1px_3px_rgb(0_0_0/0.6),0_1px_0_rgb(255_255_255/0.04)]",
    "transition-[background,box-shadow] duration-(--duration-base) ease-glide",
    "hover:not-data-disabled:not-data-readonly:bg-ink-5",
    "focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_0.75px_var(--line-2),0_0_0_2px_var(--ink-0),0_0_0_4px_rgb(74_163_255/0.55)]",
    "data-invalid:shadow-[inset_0_0_0_1px_rgb(255_97_102/0.7),inset_0_1px_3px_rgb(0_0_0/0.6)]",
    "data-disabled:cursor-not-allowed data-disabled:bg-ink-2 data-disabled:shadow-[inset_0_0_0_0.75px_var(--line-1)]",
    "data-readonly:cursor-default"
  ],
  {
    variants: {
      tone: {
        /** Active blue: something is on. */
        active: [
          "data-checked:bg-[linear-gradient(180deg,#5cb0ff,#2f86e8)] hover:data-checked:not-data-disabled:bg-[linear-gradient(180deg,#6db9ff,#3b8ff0)]",
          "data-checked:shadow-[inset_0_0_0_0.75px_rgb(255_255_255/0.18),inset_0_1px_0_rgb(255_255_255/0.25),0_0_14px_-2px_rgb(74_163_255/0.55)]",
          "data-disabled:data-checked:bg-none data-disabled:data-checked:bg-active/25 data-readonly:data-checked:bg-none data-readonly:data-checked:bg-active/50"
        ],
        /** Deny red: a switch that blocks, like a kill switch for an agent. */
        deny: [
          "data-checked:bg-[linear-gradient(180deg,#ff7a7e,#e8484d)]",
          "data-checked:shadow-[inset_0_0_0_0.75px_rgb(255_255_255/0.18),inset_0_1px_0_rgb(255_255_255/0.25),0_0_14px_-2px_rgb(255_97_102/0.55)]",
          "data-disabled:data-checked:bg-none data-disabled:data-checked:bg-deny/25 data-readonly:data-checked:bg-none data-readonly:data-checked:bg-deny/50"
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
        "block size-(--thumb) rounded-full bg-[linear-gradient(180deg,#fff,#e4e4e7)]",
        "shadow-[0_1px_2px_rgb(0_0_0/0.5),0_2px_6px_rgb(0_0_0/0.25),inset_0_-1px_0_rgb(0_0_0/0.08)]",
        "transition-[translate,width,background] duration-[420ms,220ms,160ms] ease-spring",
        "data-checked:translate-x-(--travel) data-checked:bg-[linear-gradient(180deg,#fff,#eef4ff)]",
        "group-active/switch:group-not-data-disabled/switch:w-[calc(var(--thumb)+5px)]",
        "group-active/switch:group-not-data-disabled/switch:data-checked:translate-x-[calc(var(--travel)-5px)]",
        "rtl:data-checked:-translate-x-(--travel)",
        "group-data-disabled/switch:bg-none group-data-disabled/switch:bg-ink-5 group-data-disabled/switch:shadow-none",
        "group-data-disabled/switch:data-checked:bg-white/45",
        className
      )}
    />
  )
}
