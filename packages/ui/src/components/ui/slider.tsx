import {
  Slider as UISlider,
  SliderControl as UISliderControl,
  SliderIndicator as UISliderIndicator,
  SliderThumb as UISliderThumb,
  SliderTrack as UISliderTrack,
  SliderValue as UISliderValue
} from "@ui-sdk/react/slider"
import { type ComponentProps, type ReactNode, useState } from "react"
import { cn } from "../../lib/cn.ts"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

export function SliderRoot({ className, ...props }: Styled<ComponentProps<typeof UISlider>>) {
  return (
    <UISlider
      {...props}
      className={cn("group/slider grid min-w-0 gap-3 data-[tone=warn]:[--fill:var(--warn)]", className)}
    />
  )
}

export function SliderValue({ className, ...props }: Styled<ComponentProps<typeof UISliderValue>>) {
  return (
    <UISliderValue {...props} className={cn("font-sans text-[13px] font-medium text-fg-1 tabular-nums", className)} />
  )
}

export function SliderControl({ className, ...props }: Styled<ComponentProps<typeof UISliderControl>>) {
  return (
    <UISliderControl
      {...props}
      className={cn("flex h-6 cursor-pointer items-center data-disabled:cursor-not-allowed", className)}
    />
  )
}

export function SliderTrack({ className, ...props }: Styled<ComponentProps<typeof UISliderTrack>>) {
  return (
    <UISliderTrack
      {...props}
      className={cn(
        "relative h-1 w-full rounded-full bg-ink-4",
        "shadow-[inset_0_1px_1px_rgb(0_0_0/0.6),0_1px_0_rgb(255_255_255/0.04),inset_0_0_0_0.5px_var(--line-1)]",
        className
      )}
    />
  )
}

/** The lit fill: white light, or warn amber with `data-tone="warn"` on the slider. */
export function SliderIndicator({ className, ...props }: Styled<ComponentProps<typeof UISliderIndicator>>) {
  return (
    <UISliderIndicator
      {...props}
      className={cn(
        "h-full rounded-[inherit] bg-[linear-gradient(90deg,rgb(255_255_255/0.35),#fff)] shadow-[0_0_10px_rgb(255_255_255/0.28),0_0_2px_rgb(255_255_255/0.5)]",
        "group-data-[tone=warn]/slider:bg-[linear-gradient(90deg,rgb(245_183_78/0.4),var(--warn))] group-data-[tone=warn]/slider:shadow-[0_0_12px_rgb(245_183_78/0.4)]",
        "data-disabled:bg-none data-disabled:bg-fg-4 data-disabled:shadow-none",
        className
      )}
    />
  )
}

export interface SliderThumbProps extends Omit<Styled<ComponentProps<typeof UISliderThumb>>, "children"> {
  readonly children?: ReactNode
  /** Text for the tooltip above the thumb, shown on hover, drag and keyboard focus. */
  readonly tip?: ReactNode
}

/** The glass thumb. Name it with `aria-label`, or a `FieldLabel` for a single-thumb slider. */
export function SliderThumb({ className, tip, children, ...props }: SliderThumbProps) {
  return (
    <UISliderThumb
      {...props}
      className={cn(
        "group/thumb top-1/2 size-5 -translate-y-1/2 cursor-grab rounded-full",
        "bg-[radial-gradient(circle_at_50%_50%,#fff_0_3px,rgb(255_255_255/0)_3.6px),linear-gradient(180deg,rgb(255_255_255/0.32),rgb(255_255_255/0.1))]",
        "backdrop-blur-[6px] backdrop-saturate-160",
        "shadow-[inset_0_0_0_0.75px_rgb(255_255_255/0.4),inset_0_1px_0_rgb(255_255_255/0.45),0_4px_12px_rgb(0_0_0/0.6),0_1px_2px_rgb(0_0_0/0.6)]",
        "transition-[scale,box-shadow] duration-(--duration-base) ease-spring",
        "hover:not-data-disabled:scale-110 data-dragging:scale-118 data-dragging:cursor-grabbing",
        "has-focus-visible:shadow-[inset_0_0_0_0.75px_rgb(255_255_255/0.5),0_0_0_2px_var(--ink-0),0_0_0_4px_rgb(74_163_255/0.55),0_4px_12px_rgb(0_0_0/0.6)]",
        "data-disabled:cursor-not-allowed data-disabled:bg-none data-disabled:bg-ink-5 data-disabled:shadow-[inset_0_0_0_0.75px_var(--line-2)] data-disabled:backdrop-blur-none",
        className
      )}
    >
      {tip !== undefined && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 -translate-x-1/2 translate-y-1 scale-92 opacity-0",
            "rounded-lg bg-[linear-gradient(180deg,rgb(40_40_44/0.96),rgb(24_24_27/0.96))] px-2 py-[5px] font-sans text-xs leading-none font-medium whitespace-nowrap text-fg-1 tabular-nums",
            "shadow-[var(--shadow-lift-2),inset_0_1px_0_rgb(255_255_255/0.07)]",
            "transition-[opacity,translate,scale] duration-(--duration-base) ease-spring",
            "group-hover/thumb:translate-y-0 group-hover/thumb:scale-100 group-hover/thumb:opacity-100",
            "group-data-dragging/thumb:translate-y-0 group-data-dragging/thumb:scale-100 group-data-dragging/thumb:opacity-100",
            "group-has-focus-visible/thumb:translate-y-0 group-has-focus-visible/thumb:scale-100 group-has-focus-visible/thumb:opacity-100"
          )}
        >
          {tip}
        </span>
      )}
      {children}
    </UISliderThumb>
  )
}

export interface SliderProps extends Styled<ComponentProps<typeof UISlider>> {
  /** Accessible names, one per thumb: one for a single slider, two for a range. */
  readonly thumbLabels?: ReadonlyArray<string>
  /** Formats the tooltip over each thumb; leave out for no tooltip. */
  readonly tip?: (value: number) => ReactNode
  /** `"warn"` fills amber, for limits close to a cap. */
  readonly tone?: "warn"
}

/**
 * Namera's slider, on ui-sdk's Slider: a lit fill, a glass thumb and an optional value tooltip. Pass an array value
 * (`[20, 80]`) for a range. Compose `SliderRoot` and the parts for more.
 */
export function Slider({ thumbLabels, tip, tone, value, defaultValue, onValueChange, ...props }: SliderProps) {
  const [inner, setInner] = useState(() => defaultValue ?? props.min ?? 0)
  const current = value ?? inner
  const thumbs = typeof current === "number" ? [current] : current
  return (
    <SliderRoot
      {...props}
      value={current}
      onValueChange={(next, details) => {
        setInner(next)
        onValueChange?.(next, details)
      }}
      {...(tone === undefined ? {} : { "data-tone": tone })}
    >
      <SliderControl>
        <SliderTrack>
          <SliderIndicator />
          {thumbs.map((thumb, index) => {
            const label = thumbLabels?.[index]
            return (
              <SliderThumb
                // oxlint-disable-next-line react/no-array-index-key -- a thumb is its position in the value
                key={index}
                index={index}
                {...(label === undefined ? {} : { "aria-label": label })}
                {...(tip === undefined ? {} : { tip: tip(thumb) })}
              />
            )
          })}
        </SliderTrack>
      </SliderControl>
    </SliderRoot>
  )
}
