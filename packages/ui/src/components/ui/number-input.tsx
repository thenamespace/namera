import { Add01Icon, MinusSignIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  NumberInput as UINumberInput,
  NumberInputControl as UINumberInputControl,
  NumberInputDecrement as UINumberInputDecrement,
  NumberInputGroup as UINumberInputGroup,
  NumberInputIncrement as UINumberInputIncrement,
  NumberInputScrubArea as UINumberInputScrubArea,
  NumberInputScrubAreaCursor as UINumberInputScrubAreaCursor
} from "@ui-sdk/react/number-input"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { inputBoxVariants, type InputSize } from "./input.tsx"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

/** Holds the numeric value; `min`, `max`, `step` and `format` (Intl options) go here. */
export function NumberInputRoot({ className, ...props }: Styled<ComponentProps<typeof UINumberInput>>) {
  return <UINumberInput {...props} className={cn("grid gap-2", className)} />
}

export function NumberInputGroup(
  { className, size = "md", ...props }: Styled<ComponentProps<typeof UINumberInputGroup>> & {
    readonly size?: InputSize
  }
) {
  return (
    <UINumberInputGroup
      {...props}
      data-size={size}
      className={cn(
        inputBoxVariants({ size, focus: "within" }),
        "group/number inline-flex items-center gap-0 px-1",
        className
      )}
    />
  )
}

export function NumberInputControl({ className, ...props }: Styled<ComponentProps<typeof UINumberInputControl>>) {
  return (
    <UINumberInputControl
      {...props}
      className={cn(
        "m-0 h-full w-26 min-w-0 flex-1 border-0 bg-transparent px-1 text-center font-sans font-medium text-fg-1 tabular-nums shadow-none outline-none",
        "focus-visible:outline-none disabled:text-fg-4 read-only:text-fg-2",
        className
      )}
    />
  )
}

const stepButton = cn(
  "inline-grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-[9px] bg-white/[0.035] text-fg-2",
  "shadow-[inset_0_0_0_0.75px_var(--line-1),inset_0_1px_0_rgb(255_255_255/0.04)]",
  "transition-[background-color,color,scale] duration-(--duration-fast) ease-spring active:scale-90 active:duration-75 active:ease-press",
  "hover:not-data-disabled:bg-white/8 hover:not-data-disabled:text-fg-1 data-disabled:cursor-not-allowed data-disabled:opacity-35",
  "focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--active)] [&_svg]:size-3.5",
  "group-data-[size=sm]/number:size-6 group-data-[size=sm]/number:rounded-[7px] group-data-[size=lg]/number:size-9 group-data-[size=lg]/number:rounded-[10px]"
)

export function NumberInputDecrement(
  { className, children, ...props }: Styled<ComponentProps<typeof UINumberInputDecrement>>
) {
  return (
    <UINumberInputDecrement {...props} className={cn(stepButton, className)}>
      {children ?? <HugeiconsIcon icon={MinusSignIcon} aria-hidden="true" />}
    </UINumberInputDecrement>
  )
}

export function NumberInputIncrement(
  { className, children, ...props }: Styled<ComponentProps<typeof UINumberInputIncrement>>
) {
  return (
    <UINumberInputIncrement {...props} className={cn(stepButton, className)}>
      {children ?? <HugeiconsIcon icon={Add01Icon} aria-hidden="true" />}
    </UINumberInputIncrement>
  )
}

/** Drag across it (usually the label) to change the value. */
export function NumberInputScrubArea({ className, ...props }: Styled<ComponentProps<typeof UINumberInputScrubArea>>) {
  return (
    <UINumberInputScrubArea {...props} className={cn("w-fit cursor-ew-resize [&_*]:cursor-ew-resize", className)} />
  )
}

export function NumberInputScrubAreaCursor(
  { className, ...props }: Styled<ComponentProps<typeof UINumberInputScrubAreaCursor>>
) {
  return (
    <UINumberInputScrubAreaCursor
      {...props}
      className={cn("text-fg-1 drop-shadow-[0_1px_2px_rgb(0_0_0/0.8)]", className)}
    />
  )
}

export interface NumberInputProps extends Styled<ComponentProps<typeof UINumberInput>> {
  readonly size?: InputSize
  readonly placeholder?: string
  readonly id?: string
  /** Hides the − / + buttons. */
  readonly hideSteppers?: boolean
}

/** A number field with − / + steppers, on ui-sdk's NumberInput. Compose the parts for a scrub label. */
export function NumberInput({ size, placeholder, id, hideSteppers = false, ...props }: NumberInputProps) {
  return (
    <NumberInputRoot {...props}>
      <NumberInputGroup {...(size === undefined ? {} : { size })}>
        {!hideSteppers && <NumberInputDecrement />}
        <NumberInputControl
          {...(placeholder === undefined ? {} : { placeholder })}
          {...(id === undefined ? {} : { id })}
        />
        {!hideSteppers && <NumberInputIncrement />}
      </NumberInputGroup>
    </NumberInputRoot>
  )
}
