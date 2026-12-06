import { Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Progress as UIProgress } from "@ui-sdk/react/progress"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { Bars } from "../brand/mark.tsx"

export type SpinnerSize = 12 | 14 | 16 | 20 | 28 | 40

// Bar thickness and gap grow with the box so the mark's proportions hold at every size.
const barScale: Record<SpinnerSize, string> = {
  12: "",
  14: "",
  16: "",
  20: "gap-[3px] [&>i]:h-[2.5px]",
  28: "gap-1 [&>i]:h-[3px] [&>i]:rounded-[1.5px]",
  40: "gap-1.5 [&>i]:h-1 [&>i]:rounded-[2px]"
}

export interface SpinnerProps extends Omit<ComponentProps<"output">, "children"> {
  readonly size?: SpinnerSize
  /** What is loading, for screen readers. */
  readonly label?: string
  /** Waits this long (ms) before appearing, so quick work never flickers. */
  readonly delay?: number
}

/** The mark's three bars, breathing. An indeterminate status: use `ProgressRing` when the progress is known. */
export function Spinner({ size = 14, label = "Loading", delay = 300, className, style, ...props }: SpinnerProps) {
  return (
    <output
      data-slot="spinner"
      className={cn(
        "inline-flex shrink-0 text-current",
        delay > 0 && "animate-[spinner-in_var(--duration-base)_var(--ease-glide)_both]",
        className
      )}
      style={{ animationDelay: `${delay}ms`, ...style }}
      {...props}
    >
      {delay > 0 && (
        <style href="namera-spinner" precedence="default">
          {"@keyframes spinner-in{from{opacity:0;filter:blur(2px)}}"}
        </style>
      )}
      <Bars size={size} className={barScale[size]} />
      <span className="sr-only">{label}</span>
    </output>
  )
}

export interface ProgressRingProps extends Omit<ComponentProps<typeof UIProgress>, "className" | "children" | "value"> {
  readonly className?: string
  /** 0–100. */
  readonly value: number
  /** Diameter in px. The number shows inside from 40px. */
  readonly size?: number
  readonly stroke?: number
}

/** A determinate ring for work with known steps. Turns allow-green with a check when complete. */
export function ProgressRing({ value, size = 40, stroke = 3, className, ...props }: ProgressRingProps) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const done = value >= 100
  return (
    <UIProgress
      value={value}
      className={cn("group/ring relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        className="absolute inset-0 -rotate-90 fill-none"
      >
        <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} className="stroke-white/8" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - Math.min(100, Math.max(0, value)) / 100)}
          className={cn(
            "stroke-fg-1 drop-shadow-[0_0_4px_rgb(255_255_255/0.35)]",
            "transition-[stroke-dashoffset,stroke] duration-(--duration-base) ease-glide",
            done && "stroke-allow drop-shadow-[0_0_5px_rgb(61_220_151/0.5)]"
          )}
        />
      </svg>
      {size >= 40 && (
        <span aria-hidden="true" className="relative font-sans text-xs leading-none font-medium text-fg-1 tabular-nums">
          {done ? <HugeiconsIcon icon={Tick02Icon} size={16} className="text-allow" /> : Math.round(value)}
        </span>
      )}
    </UIProgress>
  )
}
