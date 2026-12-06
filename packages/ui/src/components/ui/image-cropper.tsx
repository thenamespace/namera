import { FlipHorizontalIcon, RotateClockwiseIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ImageCropper as UIImageCropper,
  ImageCropperFlip as UIImageCropperFlip,
  ImageCropperGrid as UIImageCropperGrid,
  ImageCropperHandle as UIImageCropperHandle,
  ImageCropperImage as UIImageCropperImage,
  ImageCropperRotate as UIImageCropperRotate,
  ImageCropperSelection as UIImageCropperSelection,
  ImageCropperViewport as UIImageCropperViewport,
  ImageCropperZoom as UIImageCropperZoom
} from "@ui-sdk/react/image-cropper"
import type { ComponentProps, JSXElementConstructor, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

type ClassName = { readonly className?: string }
type Part<P extends JSXElementConstructor<any>> = Omit<ComponentProps<P>, "className"> & ClassName

export { createImageCropperController, type ImageCrop } from "@ui-sdk/react/image-cropper"

/**
 * Choose the part of an image to keep, on ui-sdk's ImageCropper: drag the selection or its handles (`mode="box"`), or
 * pan and zoom the image under a fixed frame (`mode="frame"`, an avatar editor). Pass the crop to `cropImage` from
 * `@ui-sdk/core/image`. Name it with `aria-label`.
 */
export function ImageCropper({ className, ...props }: Part<typeof UIImageCropper>) {
  return <UIImageCropper className={cn("group/cropper grid gap-3", className)} {...props} />
}

export function ImageCropperViewport({ className, ...props }: Part<typeof UIImageCropperViewport>) {
  return (
    <UIImageCropperViewport
      className={cn(
        "relative aspect-(--image-cropper-aspect-ratio,4/3) w-full touch-none overflow-hidden rounded-2xl p-4 select-none",
        "dot-grid bg-ink-1 shadow-[inset_0_0_0_0.75px_var(--line-2)]",
        "data-loading:animate-pulse motion-reduce:data-loading:animate-none",
        className
      )}
      {...props}
    />
  )
}

export function ImageCropperImage({ className, ...props }: Part<typeof UIImageCropperImage>) {
  return (
    <UIImageCropperImage
      className={cn(
        "max-w-none transition-opacity duration-(--duration-base) ease-glide data-loading:opacity-0",
        className
      )}
      {...props}
    />
  )
}

/** The crop. The image outside it dims; the thirds grid shows while dragging. */
export function ImageCropperSelection(
  { className, children, ...props }: Omit<Part<typeof UIImageCropperSelection>, "children"> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UIImageCropperSelection
      className={cn(
        "cursor-move outline-none data-loading:hidden",
        "shadow-[0_0_0_9999px_rgb(0_0_0/0.62),inset_0_0_0_1px_rgb(255_255_255/0.85)]",
        "data-[shape=circle]:rounded-full",
        "focus-visible:shadow-[0_0_0_9999px_rgb(0_0_0/0.62),inset_0_0_0_1.5px_var(--active),0_0_0_4px_rgb(74_163_255/0.35)]",
        className
      )}
      {...props}
    >
      {children ?? <ImageCropperGrid />}
    </UIImageCropperSelection>
  )
}

export function ImageCropperGrid({ className, ...props }: Part<typeof UIImageCropperGrid>) {
  return (
    <UIImageCropperGrid
      className={cn(
        "pointer-events-none rounded-[inherit] opacity-0 transition-opacity duration-(--duration-base) ease-glide",
        "bg-[linear-gradient(to_right,transparent_calc(33.33%-0.5px),rgb(255_255_255/0.35)_calc(33.33%-0.5px)_calc(33.33%+0.5px),transparent_calc(33.33%+0.5px)_calc(66.66%-0.5px),rgb(255_255_255/0.35)_calc(66.66%-0.5px)_calc(66.66%+0.5px),transparent_calc(66.66%+0.5px)),linear-gradient(to_bottom,transparent_calc(33.33%-0.5px),rgb(255_255_255/0.35)_calc(33.33%-0.5px)_calc(33.33%+0.5px),transparent_calc(33.33%+0.5px)_calc(66.66%-0.5px),rgb(255_255_255/0.35)_calc(66.66%-0.5px)_calc(66.66%+0.5px),transparent_calc(66.66%+0.5px))]",
        "data-dragging:opacity-100",
        className
      )}
      {...props}
    />
  )
}

/** Resizes the selection from an edge or a corner. Corners are lit squares, edges short bars. */
export function ImageCropperHandle({ className, ...props }: Part<typeof UIImageCropperHandle>) {
  return (
    <UIImageCropperHandle
      className={cn(
        "z-1 -translate-1/2 rounded-[3px] bg-fg-1 outline-none data-loading:hidden",
        "shadow-[0_0_0_1px_rgb(0_0_0/0.4),0_1px_4px_rgb(0_0_0/0.6)]",
        "transition-[scale,box-shadow] duration-(--duration-fast) ease-spring hover:scale-125 data-dragging:scale-125",
        "size-3 data-[position=n]:h-1 data-[position=n]:w-6 data-[position=s]:h-1 data-[position=s]:w-6",
        "data-[position=e]:h-6 data-[position=e]:w-1 data-[position=w]:h-6 data-[position=w]:w-1",
        "focus-visible:shadow-[0_0_0_2px_var(--ink-0),0_0_0_4px_rgb(74_163_255/0.7)]",
        className
      )}
      {...props}
    />
  )
}

/** The zoom range, styled as a thin lit track. */
export function ImageCropperZoom({ className, ...props }: Part<typeof UIImageCropperZoom>) {
  return (
    <UIImageCropperZoom
      className={cn(
        "h-5 w-full cursor-pointer appearance-none bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-40",
        "[&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-white/10",
        "[&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none",
        "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[image:var(--metal)]",
        "[&::-webkit-slider-thumb]:shadow-[0_1px_3px_rgb(0_0_0/0.6)]",
        "[&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-white/10",
        "[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0",
        "[&::-moz-range-thumb]:bg-[image:var(--metal)]",
        "focus-visible:[&::-webkit-slider-thumb]:shadow-[0_0_0_2px_var(--ink-0),0_0_0_4px_rgb(74_163_255/0.55)]",
        className
      )}
      {...props}
    />
  )
}

const toolClass = cn(
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-[10px] text-fg-2 [&_svg]:size-4",
  "transition-[background,color,transform] duration-(--duration-fast) ease-spring",
  "hover:bg-white/5 hover:text-fg-1 active:scale-95 focus-visible:focus-ring",
  "disabled:cursor-not-allowed disabled:opacity-40"
)

export function ImageCropperRotate({ className, ...props }: Omit<Part<typeof UIImageCropperRotate>, "children">) {
  return (
    <UIImageCropperRotate aria-label="Rotate" className={cn(toolClass, className)} {...props}>
      <HugeiconsIcon icon={RotateClockwiseIcon} aria-hidden="true" />
    </UIImageCropperRotate>
  )
}

export function ImageCropperFlip({ className, ...props }: Omit<Part<typeof UIImageCropperFlip>, "children">) {
  return (
    <UIImageCropperFlip
      aria-label="Flip"
      className={cn(toolClass, "data-[direction=vertical]:[&_svg]:rotate-90", className)}
      {...props}
    >
      <HugeiconsIcon icon={FlipHorizontalIcon} aria-hidden="true" />
    </UIImageCropperFlip>
  )
}
