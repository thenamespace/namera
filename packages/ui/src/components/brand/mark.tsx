import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

/** The Namera mark's paths in its 180 × 148.238 box. Unchanged from v1; 2D and 3D both read these. */
export const MARK_PATHS = [
  "M52.9445 21.4688H0V42.6488H52.9445V21.4688Z",
  "M137.233 63.5289H158.413V0H52.5352V21.18H105.468V42.3489H52.5352V63.5289H105.468V84.709H52.5352V105.878H105.468V127.058H52.5352V148.238H158.413V84.709H137.233V63.5289Z",
  "M52.9445 63.8218H0V85.0018H52.9445V63.8218Z",
  "M52.9445 106.164H0V127.344H52.9445V106.164Z",
  "M180 63.8218H158.82V85.0018H180V63.8218Z"
] as const

/** The comb (main path) and the four separate bars, for extrusion. */
export const MARK_MAIN = MARK_PATHS[1]
export const MARK_BARS: ReadonlyArray<readonly [x: number, y: number, width: number, height: number]> = [
  [0, 21.4688, 52.9445, 21.18],
  [0, 63.8218, 52.9445, 21.18],
  [0, 106.164, 52.9445, 21.18],
  [158.82, 63.8218, 21.18, 21.18]
]
export const MARK_WIDTH = 180
export const MARK_HEIGHT = 148.238

export interface MarkProps extends Omit<ComponentProps<"svg">, "children"> {
  /** Width in px; height follows the mark's ratio. */
  readonly size?: number
  /** Accessible name. Without one the mark is decorative. */
  readonly title?: string
}

/** The Namera mark. One solid colour, never a gradient, glow or outline. */
export function Mark({ size = 24, title, className, ...props }: MarkProps) {
  return (
    <svg
      viewBox="0 0 180 149"
      width={size}
      height={(size * 149) / 180}
      fill="currentColor"
      role={title === undefined ? undefined : "img"}
      aria-label={title}
      aria-hidden={title === undefined ? true : undefined}
      className={cn("shrink-0", className)}
      {...props}
    >
      {MARK_PATHS.map((d) => <path key={d} d={d} />)}
    </svg>
  )
}

export interface WordmarkProps extends ComponentProps<"span"> {
  /** Font size of the word in px. The mark is exactly as tall as the word's capitals. */
  readonly size?: number
}

/** Mark + "Namera", the horizontal lockup. The mark's height is the word's cap height (`1cap`). */
export function Wordmark({ size = 20, className, style, ...props }: WordmarkProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[0.36em] font-sans font-medium leading-none tracking-[-0.045em] text-fg-1",
        className
      )}
      style={{ fontSize: size, ...style }}
      {...props}
    >
      <Mark size={size} style={{ height: "1cap", width: "auto" }} />
      <span className="[text-box:trim-both_cap_alphabetic]">Namera</span>
    </span>
  )
}

export interface BarsProps extends ComponentProps<"span"> {
  /** Box size in px. */
  readonly size?: number
}

/** Loading indicator built from the mark's bars. Decorative: announce progress elsewhere. */
export function Bars({ size = 14, className, style, ...props }: BarsProps) {
  const bar = "block h-[2px] origin-left rounded-[1px] bg-current animate-bar"
  return (
    <span
      aria-hidden="true"
      className={cn("inline-grid grid-rows-3 content-center gap-[2px]", className)}
      style={{ width: size, height: size, ...style }}
      {...props}
    >
      <i className={bar} />
      <i className={bar} style={{ animationDelay: "120ms" }} />
      <i className={bar} style={{ animationDelay: "240ms" }} />
    </span>
  )
}
