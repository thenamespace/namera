import {
  Checkbox as UICheckbox,
  CheckboxGroup as UICheckboxGroup,
  CheckboxIndicator as UICheckboxIndicator
} from "@ui-sdk/react/checkbox"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

/** The box both choice controls share: the control fill, solid white once checked. */
export const choiceBoxClass = cn(
  "relative inline-grid size-[18px] shrink-0 cursor-pointer place-items-center rounded-[5.5px] bg-control text-black",
  "shadow-[inset_0_0_0_1px_var(--line-3)]",
  "transition-[scale] duration-(--duration-fast) ease-glide",
  "active:not-data-disabled:not-data-readonly:scale-88 active:duration-75 active:ease-press not-active:ease-spring",
  "focus-visible:focus-ring",
  "data-checked:bg-white",
  "data-checked:shadow-[inset_0_-1px_0_rgb(0_0_0/0.14)]",
  "data-invalid:not-data-checked:shadow-[inset_0_0_0_1px_rgb(255_97_102/0.7)]",
  "aria-invalid:not-data-checked:shadow-[inset_0_0_0_1px_rgb(255_97_102/0.7)]",
  "data-disabled:cursor-not-allowed data-disabled:bg-ink-1 data-disabled:shadow-[inset_0_0_0_1px_var(--line-1)]",
  "data-disabled:data-checked:bg-ink-5 data-disabled:data-checked:text-fg-3 data-disabled:data-checked:shadow-[inset_0_0_0_1px_var(--line-2)]",
  "data-readonly:cursor-default data-readonly:data-checked:bg-fg-2 data-readonly:data-checked:shadow-none"
)

export interface CheckboxProps extends Styled<ComponentProps<typeof UICheckbox>> {}

/**
 * Namera's checkbox, on ui-sdk's Checkbox. Checked turns solid white and the tick draws itself in; `"indeterminate"`
 * shows a dash. Wrap it with its text in a `Label`, or put it first in a `Field`.
 */
export function Checkbox({ className, children, ...props }: CheckboxProps) {
  return (
    <UICheckbox
      {...props}
      className={cn(
        choiceBoxClass,
        "data-indeterminate:bg-white",
        "data-indeterminate:shadow-[inset_0_-1px_0_rgb(0_0_0/0.14)]",
        className
      )}
    >
      {children ?? <CheckboxIndicator />}
    </UICheckbox>
  )
}

/** The tick (or dash, while indeterminate). Stays mounted so the stroke can draw in and out. */
export function CheckboxIndicator({ className, ...props }: Styled<ComponentProps<typeof UICheckboxIndicator>>) {
  return (
    <UICheckboxIndicator
      keepMounted
      {...props}
      className={cn("group/indicator grid place-items-center", className)}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-3 overflow-visible"
      >
        <path
          d="M2.5 6.3 5 8.6 9.6 3.6"
          pathLength={1}
          className={cn(
            "[stroke-dasharray:1] [stroke-dashoffset:0]",
            "transition-[stroke-dashoffset,opacity] delay-[30ms] duration-[260ms] ease-glide",
            "group-data-unchecked/indicator:[stroke-dashoffset:1] group-data-starting-style/indicator:[stroke-dashoffset:1]",
            "group-data-ending-style/indicator:opacity-0 group-data-indeterminate/indicator:hidden"
          )}
        />
        <path
          d="M3 6h6"
          className="hidden origin-center group-data-indeterminate/indicator:block group-data-indeterminate/indicator:animate-in group-data-indeterminate/indicator:zoom-in-0 group-data-indeterminate/indicator:ease-spring"
        />
      </svg>
    </UICheckboxIndicator>
  )
}

/** A set of checkboxes submitting under one name. Add a checkbox with `parent` to check or clear them all. */
export function CheckboxGroup({ className, ...props }: Styled<ComponentProps<typeof UICheckboxGroup>>) {
  return <UICheckboxGroup {...props} className={cn("grid gap-3", className)} />
}
