import { Radio as UIRadio, RadioGroup as UIRadioGroup, RadioIndicator as UIRadioIndicator } from "@ui-sdk/react/radio"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { choiceBoxClass } from "./checkbox.tsx"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

/** One radio group, arrow keys move between its radios. Name it with a `FieldLabel`, `Label` or `aria-label`. */
export function RadioGroup({ className, ...props }: Styled<ComponentProps<typeof UIRadioGroup>>) {
  return <UIRadioGroup {...props} className={cn("grid gap-3", className)} />
}

/** A radio: lit metal while checked, with a dot that springs in. Wrap it with its text in a `Label`. */
export function Radio({ className, children, ...props }: Styled<ComponentProps<typeof UIRadio>>) {
  return (
    <UIRadio {...props} className={cn(choiceBoxClass, "rounded-full", className)}>
      {children ?? <RadioIndicator />}
    </UIRadio>
  )
}

export function RadioIndicator({ className, ...props }: Styled<ComponentProps<typeof UIRadioIndicator>>) {
  return (
    <UIRadioIndicator
      keepMounted
      {...props}
      className={cn(
        "size-1.5 rounded-full bg-[#0a0a0b] shadow-[0_1px_0_rgb(255_255_255/0.5)]",
        "transition-[scale,opacity] duration-(--duration-base) ease-spring",
        "data-unchecked:scale-0 data-unchecked:opacity-0 data-starting-style:scale-0 data-starting-style:opacity-0",
        "data-ending-style:scale-0 data-ending-style:opacity-0 data-disabled:bg-fg-3 data-disabled:shadow-none",
        className
      )}
    />
  )
}
