import {
  OTPInput as UIOTPInput,
  OTPInputGroup as UIOTPInputGroup,
  OTPInputSeparator as UIOTPInputSeparator,
  OTPInputSlot as UIOTPInputSlot
} from "@ui-sdk/react/otp-input"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

/**
 * One-time code entry on ui-sdk's OTPInput: one native input behind a row of slots, so paste, autofill and undo
 * work. Set `data-verified` to light the slots allow-green after a code checks out.
 */
export function OTPInput({ className, ...props }: Styled<ComponentProps<typeof UIOTPInput>>) {
  return <UIOTPInput {...props} className={cn("group/otp flex items-center gap-2.5 max-sm:gap-1.5", className)} />
}

export function OTPInputGroup({ className, ...props }: Styled<ComponentProps<typeof UIOTPInputGroup>>) {
  return <UIOTPInputGroup {...props} className={cn("flex gap-2 max-sm:gap-1", className)} />
}

export function OTPInputSlot({ className, ...props }: Styled<ComponentProps<typeof UIOTPInputSlot>>) {
  return (
    <UIOTPInputSlot
      {...props}
      className={cn(
        "relative grid h-[54px] w-[46px] place-items-center rounded-xl bg-ink-2 font-mono text-[22px] font-medium text-fg-1 tabular-nums",
        "max-sm:h-11 max-sm:w-[34px] max-sm:rounded-[10px] max-sm:text-[17px]",
        "shadow-[inset_0_0_0_0.75px_var(--line-2),inset_0_1px_2px_rgb(0_0_0/0.55),inset_0_6px_10px_-8px_rgb(0_0_0/0.6),0_1px_0_rgb(255_255_255/0.035)]",
        "transition-shadow duration-(--duration-fast) ease-glide",
        "data-filled:animate-in data-filled:zoom-in-90 data-filled:duration-(--duration-base) data-filled:ease-spring",
        "data-active:shadow-[inset_0_0_0_1px_rgb(150_200_255/0.62),inset_0_1px_2px_rgb(0_0_0/0.55),0_0_0_3px_rgb(74_163_255/0.2)]",
        "data-fake-caret:after:h-[22px] data-fake-caret:after:w-[1.5px] data-fake-caret:after:rounded-[1px] data-fake-caret:after:bg-active data-fake-caret:after:content-['']",
        "data-fake-caret:after:animate-pulse",
        "data-disabled:bg-ink-1 data-disabled:text-fg-4 data-disabled:shadow-[inset_0_0_0_0.75px_var(--line-1)]",
        "group-has-aria-invalid/otp:shadow-[inset_0_0_0_1px_rgb(255_97_102/0.62),inset_0_1px_2px_rgb(0_0_0/0.55)]",
        "group-data-verified/otp:text-allow group-data-verified/otp:shadow-[inset_0_0_0_1px_rgb(61_220_151/0.55),inset_0_1px_2px_rgb(0_0_0/0.55),0_0_0_3px_rgb(61_220_151/0.12)]",
        className
      )}
    />
  )
}

export function OTPInputSeparator(
  { className, children, ...props }: Styled<ComponentProps<typeof UIOTPInputSeparator>>
) {
  return (
    <UIOTPInputSeparator {...props} className={cn("grid place-items-center text-fg-4", className)}>
      {children ?? <span aria-hidden="true" className="h-px w-3 rounded-full bg-current" />}
    </UIOTPInputSeparator>
  )
}
