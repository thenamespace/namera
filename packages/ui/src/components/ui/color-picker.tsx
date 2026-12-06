import { ColorPickerIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ColorPicker as UIColorPicker,
  ColorPickerArea as UIColorPickerArea,
  ColorPickerAreaCanvas as UIColorPickerAreaCanvas,
  ColorPickerAreaThumb as UIColorPickerAreaThumb,
  ColorPickerChannelInput as UIColorPickerChannelInput,
  ColorPickerEyeDropper as UIColorPickerEyeDropper,
  ColorPickerInput as UIColorPickerInput,
  ColorPickerSlider as UIColorPickerSlider,
  ColorPickerSliderThumb as UIColorPickerSliderThumb,
  ColorPickerSwatch as UIColorPickerSwatch,
  ColorPickerSwatches as UIColorPickerSwatches,
  ColorPickerSwatchItem as UIColorPickerSwatchItem
} from "@ui-sdk/react/color-picker"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"
import { inputBoxVariants } from "./input.tsx"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

/** Picks a colour, on ui-sdk's Color Picker. Every part is optional; compose the ones a picker needs. */
export function ColorPicker({ className, ...props }: Styled<ComponentProps<typeof UIColorPicker>>) {
  return (
    <UIColorPicker
      {...props}
      className={cn("grid w-68 max-w-full gap-3 data-disabled:opacity-45", className)}
    />
  )
}

/** The two-channel area (saturation across, brightness up, by default). */
export function ColorPickerArea({ className, ...props }: Styled<ComponentProps<typeof UIColorPickerArea>>) {
  return (
    <UIColorPickerArea
      {...props}
      className={cn(
        "relative h-44 touch-none rounded-xl bg-(image:--color-area-background)",
        "shadow-[inset_0_0_0_0.75px_rgb(255_255_255/0.12),inset_0_-40px_40px_-40px_rgb(0_0_0/0.4)]",
        className
      )}
    />
  )
}

/** Paints the area for channels no gradient can draw, like OKLCH's chroma and lightness. */
export function ColorPickerAreaCanvas({ className, ...props }: Styled<ComponentProps<typeof UIColorPickerAreaCanvas>>) {
  return (
    <UIColorPickerAreaCanvas {...props} className={cn("absolute inset-0 size-full rounded-[inherit]", className)} />
  )
}

const thumbClass = cn(
  "size-5 -translate-1/2 cursor-grab rounded-full border-[2.5px] border-white bg-(--color-picker-color)",
  "shadow-[0_0_0_0.75px_rgb(0_0_0/0.35),0_2px_8px_rgb(0_0_0/0.55),inset_0_0_0_0.75px_rgb(0_0_0/0.2)]",
  "transition-[scale,box-shadow] duration-(--duration-base) ease-spring hover:scale-112 active:scale-120 active:cursor-grabbing",
  "focus-visible:shadow-[0_0_0_0.75px_rgb(0_0_0/0.35),0_0_0_3px_rgb(74_163_255/0.7),0_2px_8px_rgb(0_0_0/0.55)] focus-visible:outline-none"
)

export function ColorPickerAreaThumb({ className, ...props }: Styled<ComponentProps<typeof UIColorPickerAreaThumb>>) {
  return <UIColorPickerAreaThumb {...props} className={cn(thumbClass, className)} />
}

/** One channel, like `hue` or `alpha`. */
export function ColorPickerSlider({ className, ...props }: Styled<ComponentProps<typeof UIColorPickerSlider>>) {
  return (
    <UIColorPickerSlider
      {...props}
      className={cn(
        "relative h-3.5 touch-none rounded-full data-[orientation=vertical]:h-auto data-[orientation=vertical]:w-3.5",
        // A checkerboard behind the fill, so transparency reads.
        "[background:var(--color-slider-background),repeating-conic-gradient(var(--ink-5)_0_25%,var(--ink-3)_0_50%)_0_0/8px_8px]",
        "shadow-[inset_0_0_0_0.75px_rgb(255_255_255/0.12),inset_0_1px_2px_rgb(0_0_0/0.4)]",
        className
      )}
    />
  )
}

export function ColorPickerSliderThumb(
  { className, ...props }: Styled<ComponentProps<typeof UIColorPickerSliderThumb>>
) {
  return <UIColorPickerSliderThumb {...props} className={cn(thumbClass, "top-1/2", className)} />
}

/** The current colour, named for screen readers. */
export function ColorPickerSwatch({ className, ...props }: Styled<ComponentProps<typeof UIColorPickerSwatch>>) {
  return (
    <UIColorPickerSwatch
      {...props}
      className={cn(
        "size-[38px] shrink-0 rounded-xl",
        "[background:linear-gradient(var(--color-picker-color),var(--color-picker-color)),repeating-conic-gradient(var(--ink-5)_0_25%,var(--ink-3)_0_50%)_0_0/8px_8px]",
        "shadow-[inset_0_0_0_0.75px_rgb(255_255_255/0.14),inset_0_1px_0_rgb(255_255_255/0.15)]",
        className
      )}
    />
  )
}

/** Reads any CSS colour on Enter or blur. */
export function ColorPickerInput({ className, ...props }: Styled<ComponentProps<typeof UIColorPickerInput>>) {
  return (
    <UIColorPickerInput
      {...props}
      className={cn(inputBoxVariants({ size: "md" }), "min-w-0 flex-1 font-mono text-[13px] font-[450]", className)}
    />
  )
}

/** One channel as a number, like red from 0 to 255. */
export function ColorPickerChannelInput(
  { className, ...props }: Styled<ComponentProps<typeof UIColorPickerChannelInput>>
) {
  return (
    <UIColorPickerChannelInput
      {...props}
      className={cn(
        inputBoxVariants({ size: "md" }),
        "min-w-0 flex-1 px-1.5 text-center font-mono text-[13px] font-[450] tabular-nums",
        className
      )}
    />
  )
}

/** Picks a colour from the screen where the browser can; hidden where it can't. Label it. */
export function ColorPickerEyeDropper(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UIColorPickerEyeDropper>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UIColorPickerEyeDropper
      {...props}
      className={cn(
        "glass relative inline-grid size-[38px] shrink-0 cursor-pointer place-items-center rounded-xl text-fg-2 [&_svg]:size-[15px]",
        "transition-[color,scale] duration-(--duration-fast) ease-press hover:bg-(image:--glass-hover) hover:text-fg-1 active:scale-95",
        "focus-visible:focus-ring data-unsupported:hidden",
        className
      )}
    >
      {children ?? <HugeiconsIcon icon={ColorPickerIcon} aria-hidden="true" />}
    </UIColorPickerEyeDropper>
  )
}

/** Preset colours: one tab stop, arrow keys between them. */
export function ColorPickerSwatches({ className, ...props }: Styled<ComponentProps<typeof UIColorPickerSwatches>>) {
  return <UIColorPickerSwatches {...props} className={cn("flex flex-wrap gap-2", className)} />
}

export function ColorPickerSwatchItem({ className, ...props }: Styled<ComponentProps<typeof UIColorPickerSwatchItem>>) {
  return (
    <UIColorPickerSwatchItem
      {...props}
      className={cn(
        "size-6 cursor-pointer rounded-full border-0 bg-(--color-picker-color) p-0",
        "shadow-[inset_0_0_0_0.75px_rgb(255_255_255/0.14),inset_0_1px_0_rgb(255_255_255/0.15)]",
        "transition-[scale,box-shadow] duration-(--duration-base) ease-spring hover:scale-112",
        "data-selected:shadow-[inset_0_0_0_0.75px_rgb(255_255_255/0.2),0_0_0_2px_var(--ink-1),0_0_0_3.5px_#fff]",
        "focus-visible:shadow-[0_0_0_2px_var(--ink-1),0_0_0_4px_rgb(74_163_255/0.7)] focus-visible:outline-none",
        className
      )}
    />
  )
}
