import {
  Progress as UIProgress,
  ProgressIndicator as UIProgressIndicator,
  ProgressLabel as UIProgressLabel,
  ProgressTrack as UIProgressTrack,
  ProgressValue as UIProgressValue
} from "@ui-sdk/react/progress"
import type { ComponentProps, CSSProperties } from "react"
import { cn } from "../../lib/cn.ts"

type ClassName = { readonly className?: string }

export interface ProgressProps extends Omit<ComponentProps<typeof UIProgress>, "className">, ClassName {
  /** `deny` for a task that failed part-way. Complete turns allow-green on its own. */
  readonly tone?: "default" | "deny"
}

/**
 * A task's progress on ui-sdk's Progress: label and value on one line, a lit bar under them. `value={null}` is
 * indeterminate: a light sweeps the track.
 */
export function Progress({ className, tone = "default", ...props }: ProgressProps) {
  return (
    <UIProgress
      data-tone={tone}
      className={cn(
        "group/progress grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-2",
        className
      )}
      {...props}
    />
  )
}

export function ProgressLabel(
  { className, ...props }: Omit<ComponentProps<typeof UIProgressLabel>, "className"> & ClassName
) {
  return (
    <UIProgressLabel
      className={cn("font-sans text-[13px] leading-[1.2] font-medium tracking-[-0.005em] text-fg-1", className)}
      {...props}
    />
  )
}

export function ProgressValue(
  { className, ...props }: Omit<ComponentProps<typeof UIProgressValue>, "className"> & ClassName
) {
  return (
    <UIProgressValue
      className={cn(
        "col-start-2 justify-self-end font-mono text-[12.5px] leading-none text-fg-2 tabular-nums",
        "data-complete:text-allow group-data-[tone=deny]/progress:text-deny",
        className
      )}
      {...props}
    />
  )
}

export interface ProgressTrackProps extends Omit<ComponentProps<typeof UIProgressTrack>, "className">, ClassName {
  /** Track height in px. */
  readonly size?: 2 | 4 | 6
}

export function ProgressTrack({ className, size = 6, style, ...props }: ProgressTrackProps) {
  return (
    <UIProgressTrack
      className={cn(
        "relative col-span-full h-(--progress-track) overflow-hidden rounded-full bg-white/6",
        "shadow-[inset_0_1px_1px_rgb(0_0_0/0.5),inset_0_0_0_0.75px_var(--line-1)]",
        className
      )}
      style={{ "--progress-track": `${size}px`, ...(typeof style === "object" ? style : {}) } as CSSProperties}
      {...props}
    />
  )
}

export function ProgressIndicator(
  { className, ...props }: Omit<ComponentProps<typeof UIProgressIndicator>, "className"> & ClassName
) {
  return (
    <UIProgressIndicator
      className={cn(
        "block h-full rounded-[inherit] bg-linear-to-r from-white/55 to-white shadow-[0_0_10px_rgb(255_255_255/0.35)]",
        "transition-[width,background] duration-(--duration-slow) ease-glide",
        "data-complete:from-allow/55 data-complete:to-allow data-complete:shadow-[0_0_10px_rgb(61_220_151/0.45)]",
        "group-data-[tone=deny]/progress:from-deny group-data-[tone=deny]/progress:to-deny",
        "group-data-[tone=deny]/progress:shadow-[0_0_10px_rgb(255_97_102/0.45)]",
        "data-indeterminate:absolute data-indeterminate:inset-y-0 data-indeterminate:w-[40%]! data-indeterminate:shadow-none",
        "data-indeterminate:bg-linear-to-r data-indeterminate:from-transparent data-indeterminate:via-white/90 data-indeterminate:to-transparent",
        "data-indeterminate:animate-[progress-sweep_1.3s_var(--ease-swift)_infinite] motion-reduce:data-indeterminate:animate-none",
        className
      )}
      {...props}
    >
      <style href="namera-progress" precedence="default">
        {"@keyframes progress-sweep{from{left:-40%}to{left:100%}}"}
      </style>
    </UIProgressIndicator>
  )
}

export interface ProgressBarProps extends ProgressProps {
  readonly label?: string
  /** Shows the formatted value next to the label. */
  readonly showValue?: boolean
  readonly size?: ProgressTrackProps["size"]
}

/** The common composition: label, value, track and indicator. */
export function ProgressBar({ label, showValue = true, size, ...props }: ProgressBarProps) {
  return (
    <Progress aria-label={label === undefined ? props["aria-label"] : undefined} {...props}>
      {label !== undefined && <ProgressLabel>{label}</ProgressLabel>}
      {showValue && <ProgressValue />}
      <ProgressTrack {...(size === undefined ? {} : { size })}>
        <ProgressIndicator />
      </ProgressTrack>
    </Progress>
  )
}
