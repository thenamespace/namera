import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  PasswordInput as UIPasswordInput,
  PasswordInputControl as UIPasswordInputControl,
  PasswordInputToggle as UIPasswordInputToggle
} from "@ui-sdk/react/password-input"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { inputBoxVariants, inputControlClass, type InputSize } from "./input.tsx"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

/** The box: holds the value and whether it shows. Form props (`name`, `required`, `disabled`) go here. */
export function PasswordInputRoot(
  { className, size = "md", ...props }: Styled<ComponentProps<typeof UIPasswordInput>> & { readonly size?: InputSize }
) {
  return (
    <UIPasswordInput
      {...props}
      data-size={size}
      className={cn(inputBoxVariants({ size, focus: "within" }), "flex items-center gap-2 pe-[5px]", className)}
    />
  )
}

export function PasswordInputControl({ className, ...props }: Styled<ComponentProps<typeof UIPasswordInputControl>>) {
  return (
    <UIPasswordInputControl
      {...props}
      className={cn(
        inputControlClass,
        "tabular-nums data-[visible]:tracking-normal not-data-visible:tracking-[0.12em]",
        className
      )}
    />
  )
}

/** Shows and hides the password. Labelled by ui-sdk; renders an eye that crosses out while visible. */
export function PasswordInputToggle(
  { className, children, ...props }: Styled<ComponentProps<typeof UIPasswordInputToggle>>
) {
  return (
    <UIPasswordInputToggle
      {...props}
      className={cn(
        "group/toggle inline-grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-fg-3",
        "transition-[color,background-color,scale] duration-(--duration-fast) ease-press",
        "hover:bg-white/6 hover:text-fg-1 active:scale-92 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--active)]",
        "[&_svg]:size-[15px] [&_svg]:transition-[scale] [&_svg]:duration-(--duration-base) [&_svg]:ease-spring active:[&_svg]:scale-80",
        className
      )}
    >
      {children ?? (
        <>
          <HugeiconsIcon icon={ViewIcon} aria-hidden="true" className="group-data-visible/toggle:hidden" />
          <HugeiconsIcon
            icon={ViewOffSlashIcon}
            aria-hidden="true"
            className="hidden group-data-visible/toggle:block"
          />
        </>
      )}
    </UIPasswordInputToggle>
  )
}

export interface PasswordInputProps extends Styled<ComponentProps<typeof UIPasswordInput>> {
  readonly size?: InputSize
  readonly placeholder?: string
  readonly id?: string
}

/** A password field with a show / hide toggle, on ui-sdk's PasswordInput. Compose the parts for more control. */
export function PasswordInput({ placeholder, id, ...props }: PasswordInputProps) {
  return (
    <PasswordInputRoot {...props}>
      <PasswordInputControl
        {...(placeholder === undefined ? {} : { placeholder })}
        {...(id === undefined ? {} : { id })}
      />
      <PasswordInputToggle />
    </PasswordInputRoot>
  )
}
