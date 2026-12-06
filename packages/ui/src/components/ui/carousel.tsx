import { ArrowLeft01Icon, ArrowRight01Icon, PauseIcon, PlayIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Carousel as UICarousel,
  CarouselContent as UICarouselContent,
  CarouselIndicator as UICarouselIndicator,
  CarouselIndicatorGroup as UICarouselIndicatorGroup,
  CarouselItem as UICarouselItem,
  CarouselNext as UICarouselNext,
  CarouselPlayToggle as UICarouselPlayToggle,
  CarouselPrevious as UICarouselPrevious,
  CarouselViewport as UICarouselViewport
} from "@ui-sdk/react/carousel"
import type { ComponentProps, JSXElementConstructor, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

type ClassName = { readonly className?: string }
type Part<P extends JSXElementConstructor<any>> = Omit<ComponentProps<P>, "className"> & ClassName
type WithChildren<P extends JSXElementConstructor<any>> = Omit<Part<P>, "children"> & { readonly children?: ReactNode }

/**
 * Slides one page at a time on ui-sdk's Carousel: native scrolling, swipes, arrow keys, optional rotation. Name it
 * with `aria-label`.
 */
export function Carousel({ className, ...props }: Part<typeof UICarousel>) {
  return (
    <UICarousel className={cn("group/carousel grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5", className)} {...props} />
  )
}

export function CarouselViewport({ className, ...props }: Part<typeof UICarouselViewport>) {
  return (
    <UICarouselViewport
      className={cn(
        "rounded-[20px] outline-none focus-visible:focus-ring data-dragging:cursor-grabbing",
        className
      )}
      {...props}
    />
  )
}

export function CarouselContent({ className, ...props }: Part<typeof UICarouselContent>) {
  return <UICarouselContent className={cn("gap-4", className)} {...props} />
}

/** A slide. Slides out of view dim and settle back a little. */
export function CarouselItem({ className, ...props }: Part<typeof UICarouselItem>) {
  return (
    <UICarouselItem
      className={cn(
        "min-w-0 shrink-0 grow-0 basis-full transition-[opacity,scale] duration-(--duration-slow) ease-spring",
        "not-data-in-view:scale-96 not-data-in-view:opacity-35",
        className
      )}
      {...props}
    />
  )
}

const stepClass = cn(
  "glass relative grid size-9 cursor-pointer place-items-center rounded-full text-fg-1 [&_svg]:size-4",
  "transition-[transform,opacity,background] duration-(--duration-fast) ease-spring",
  "hover:not-data-disabled:bg-(image:--glass-hover) active:not-data-disabled:scale-92 active:duration-75 active:ease-press",
  "focus-visible:focus-ring data-disabled:cursor-default data-disabled:opacity-30"
)

export function CarouselPrevious(
  { className, children, ...props }: WithChildren<typeof UICarouselPrevious>
) {
  return (
    <UICarouselPrevious aria-label="Previous slide" className={cn(stepClass, className)} {...props}>
      {children ?? <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden="true" />}
    </UICarouselPrevious>
  )
}

export function CarouselNext({ className, children, ...props }: WithChildren<typeof UICarouselNext>) {
  return (
    <UICarouselNext aria-label="Next slide" className={cn(stepClass, className)} {...props}>
      {children ?? <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden="true" />}
    </UICarouselNext>
  )
}

export function CarouselIndicatorGroup({ className, ...props }: Part<typeof UICarouselIndicatorGroup>) {
  return <UICarouselIndicatorGroup className={cn("flex items-center gap-1.5", className)} {...props} />
}

/** A page dot that stretches into a lit pill when selected. */
export function CarouselIndicator({ className, ...props }: Part<typeof UICarouselIndicator>) {
  return (
    <UICarouselIndicator
      className={cn(
        "h-1.5 w-1.5 cursor-pointer rounded-[3px] bg-white/20",
        "transition-[width,background] duration-(--duration-slow) ease-spring hover:bg-white/40",
        "data-selected:w-[22px] data-selected:bg-fg-1 data-selected:shadow-[0_0_8px_rgb(255_255_255/0.4)]",
        "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-active",
        className
      )}
      {...props}
    />
  )
}

export function CarouselPlayToggle({ className, ...props }: Omit<Part<typeof UICarouselPlayToggle>, "children">) {
  return (
    <UICarouselPlayToggle
      className={cn(
        "group/play grid size-[30px] cursor-pointer place-items-center rounded-full bg-white/5 text-fg-2 [&_svg]:size-[13px]",
        "shadow-[inset_0_0_0_0.75px_var(--line-2)] transition-[color,background] duration-(--duration-fast)",
        "hover:bg-white/9 hover:text-fg-1 focus-visible:focus-ring",
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          <HugeiconsIcon icon={state.playing ? PauseIcon : PlayIcon} aria-hidden="true" />
          <span className="sr-only">{state.playing ? "Pause rotation" : "Start rotation"}</span>
        </>
      )}
    </UICarouselPlayToggle>
  )
}

/** A thin bar that fills over each rotation interval and pauses with the carousel. */
export function CarouselProgress({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="carousel-progress"
      className={cn("block h-0.5 flex-1 overflow-hidden rounded-[1px] bg-white/10", className)}
      {...props}
    >
      <span
        className={cn(
          "block size-full origin-left scale-x-0 bg-fg-1 shadow-[0_0_8px_rgb(255_255_255/0.5)]",
          "group-data-playing/carousel:animate-[carousel-fill_var(--carousel-interval,5s)_linear_forwards]",
          "group-data-paused/carousel:[animation-play-state:paused]"
        )}
      />
      <style href="namera-carousel" precedence="default">
        {"@keyframes carousel-fill{to{transform:scaleX(1)}}"}
      </style>
    </span>
  )
}
