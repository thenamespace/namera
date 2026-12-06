import {
  Meter as UIMeter,
  MeterIndicator as UIMeterIndicator,
  MeterLabel as UIMeterLabel,
  MeterTrack as UIMeterTrack,
  MeterValue as UIMeterValue
} from "@ui-sdk/react/meter"
import type { ComponentProps, CSSProperties, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

type ClassName = { readonly className?: string }

export type MeterTone = "default" | "warn" | "deny"

export interface MeterProps extends Omit<ComponentProps<typeof UIMeter>, "className">, ClassName {
  /** Fixed tone. Without one, `warnAt` and `denyAt` pick it from the value. */
  readonly tone?: MeterTone
  /** Share of the range (0–100) from which the meter reads as a warning. */
  readonly warnAt?: number
  /** Share of the range (0–100) from which the meter reads as at its limit. */
  readonly denyAt?: number
}

const toneOf = (percent: number, warnAt: number | undefined, denyAt: number | undefined): MeterTone =>
  denyAt !== undefined && percent >= denyAt ? "deny" : warnAt !== undefined && percent >= warnAt ? "warn" : "default"

/**
 * A reading in a known range, on ui-sdk's Meter: a spend against its limit, calls against a rate. White while
 * there's headroom; warn and deny tones as it nears the limit.
 */
export function Meter({ className, tone, warnAt, denyAt, value, min = 0, max = 100, ...props }: MeterProps) {
  const percent = max === min ? 0 : ((value - min) / (max - min)) * 100
  return (
    <UIMeter
      value={value}
      min={min}
      max={max}
      data-tone={tone ?? toneOf(percent, warnAt, denyAt)}
      className={cn(
        "group/meter grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-2",
        className
      )}
      {...props}
    />
  )
}

export function MeterLabel(
  { className, ...props }: Omit<ComponentProps<typeof UIMeterLabel>, "className"> & ClassName
) {
  return (
    <UIMeterLabel
      className={cn("font-sans text-[13px] leading-[1.2] font-medium tracking-[-0.005em] text-fg-1", className)}
      {...props}
    />
  )
}

export function MeterValue(
  { className, ...props }: Omit<ComponentProps<typeof UIMeterValue>, "className"> & ClassName
) {
  return (
    <UIMeterValue
      className={cn(
        "col-start-2 justify-self-end font-mono text-[12.5px] leading-none text-fg-2 tabular-nums",
        "group-data-[tone=warn]/meter:text-warn group-data-[tone=deny]/meter:text-deny",
        className
      )}
      {...props}
    />
  )
}

export interface MeterTrackProps
  extends Omit<ComponentProps<typeof UIMeterTrack>, "className" | "children">, ClassName
{
  readonly children?: ReactNode
  /** Track height in px. */
  readonly size?: 3 | 4 | 6 | 8
  /** A tick at this share of the range (0–100), e.g. where a soft limit sits. */
  readonly tick?: number
}

export function MeterTrack({ className, size = 6, tick, style, children, ...props }: MeterTrackProps) {
  return (
    <UIMeterTrack
      className={cn(
        "relative col-span-full h-(--meter-track) rounded-full bg-white/6",
        "shadow-[inset_0_1px_1px_rgb(0_0_0/0.5),inset_0_0_0_0.75px_var(--line-1)]",
        className
      )}
      style={{ "--meter-track": `${size}px`, ...(typeof style === "object" ? style : {}) } as CSSProperties}
      {...props}
    >
      {children}
      {tick !== undefined && (
        <span
          aria-hidden="true"
          className="absolute -inset-y-1 w-px bg-line-3"
          style={{ insetInlineStart: `${tick}%` }}
        />
      )}
    </UIMeterTrack>
  )
}

export function MeterIndicator(
  { className, ...props }: Omit<ComponentProps<typeof UIMeterIndicator>, "className"> & ClassName
) {
  return (
    <UIMeterIndicator
      className={cn(
        "block h-full rounded-[inherit] bg-linear-to-r from-white/55 to-white shadow-[0_0_10px_rgb(255_255_255/0.35)]",
        "transition-[width] duration-(--duration-slow) ease-glide",
        "group-data-[tone=warn]/meter:from-warn/50 group-data-[tone=warn]/meter:to-warn",
        "group-data-[tone=warn]/meter:shadow-[0_0_10px_rgb(245_183_78/0.45)]",
        "group-data-[tone=deny]/meter:from-deny/50 group-data-[tone=deny]/meter:to-deny",
        "group-data-[tone=deny]/meter:shadow-[0_0_10px_rgb(255_97_102/0.5)]",
        className
      )}
      {...props}
    />
  )
}

export interface MeterBarProps extends MeterProps {
  readonly label?: ReactNode
  /** Visible value; the formatted value by default. */
  readonly valueText?: ReactNode
  readonly size?: MeterTrackProps["size"]
  readonly tick?: number
}

/** The common composition: label, value, track and indicator. */
export function MeterBar({ label, valueText, size, tick, ...props }: MeterBarProps) {
  return (
    <Meter {...props}>
      {label !== undefined && <MeterLabel>{label}</MeterLabel>}
      <MeterValue>{valueText}</MeterValue>
      <MeterTrack {...(size === undefined ? {} : { size })} {...(tick === undefined ? {} : { tick })}>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  )
}

export interface MeterRingProps extends MeterProps {
  readonly label?: ReactNode
  /** Large reading in the centre; the formatted value by default. */
  readonly valueText?: ReactNode
  /** Small caption under the reading, e.g. "of 50 USDC". */
  readonly caption?: ReactNode
  /** Diameter in px. */
  readonly size?: number
}

/** A 300° gauge for a single headline reading, such as today's spend against the daily limit. */
export function MeterRing({ label, valueText, caption, size = 112, className, style, ...props }: MeterRingProps) {
  return (
    <Meter
      className={cn("relative grid! grid-cols-1! place-items-center", className)}
      style={{ width: size, height: size, ...(typeof style === "object" ? style : {}) }}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 rounded-full [--ring:#fff] group-data-[tone=warn]/meter:[--ring:var(--warn)] group-data-[tone=deny]/meter:[--ring:var(--deny)]",
          "bg-[conic-gradient(from_210deg,var(--ring)_0_calc(var(--meter-value)*0.8333),rgb(255_255_255/0.07)_0_83.33%,transparent_0)]",
          "mask-[radial-gradient(farthest-side,transparent_calc(100%-7px),#000_calc(100%-6px))]",
          "drop-shadow-[0_0_6px_color-mix(in_srgb,var(--ring)_45%,transparent)]"
        )}
      />
      <span className="relative grid justify-items-center gap-1 text-center">
        <MeterValue className="col-start-1 justify-self-center font-sans text-[22px] tracking-[-0.04em] text-fg-1">
          {valueText}
        </MeterValue>
        {caption !== undefined && <span className="font-mono text-[11px] leading-none text-fg-3">{caption}</span>}
      </span>
      {label !== undefined && (
        <MeterLabel className="absolute -bottom-0.5 font-mono text-[11px] tracking-[0.06em] text-fg-3 uppercase">
          {label}
        </MeterLabel>
      )}
    </Meter>
  )
}
