import { type ComponentProps, useId } from "react"
import { cn } from "../../lib/cn.ts"
import { MARK_PATHS } from "./mark.tsx"

/** A continuous-corner squircle (superellipse, n = 5), the iOS app tile shape, in a `size` box. */
function squirclePath(size: number, n = 5, steps = 96): string {
  const r = size / 2
  const points: Array<string> = []
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2
    const cos = Math.cos(t)
    const sin = Math.sin(t)
    const x = r + r * Math.sign(cos) * Math.abs(cos) ** (2 / n)
    const y = r + r * Math.sign(sin) * Math.abs(sin) ** (2 / n)
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`)
  }
  return `M${points.join("L")}Z`
}

const SQUIRCLE = squirclePath(1024)
/** The mark fills 52% of the tile, its optical centre 1% above the middle. */
const MARK_SCALE = 532 / 180

export interface AppIconProps extends Omit<ComponentProps<"svg">, "children"> {
  /** Width and height in px. */
  readonly size?: number
  /** Accessible name. Without one the icon is decorative. */
  readonly title?: string
  /** Drop shadow, for icons shown on a surface (a dock, a store listing). */
  readonly shadow?: boolean
}

/**
 * The app icon: black squircle tile with a lit rim and a faint glow, the mark in brushed metal with a specular
 * bevel. Below 48px the bevel turns to mush, so the mark is drawn flat.
 */
export function AppIcon({ size = 64, title, shadow = false, className, ...props }: AppIconProps) {
  const id = useId().replace(/[^\w-]/g, "")
  const bevel = size >= 48
  return (
    <svg
      viewBox="0 0 1024 1024"
      width={size}
      height={size}
      role={title === undefined ? undefined : "img"}
      aria-label={title}
      aria-hidden={title === undefined ? true : undefined}
      className={cn(
        "block shrink-0 overflow-visible",
        shadow && "drop-shadow-[0_6px_14px_rgb(0_0_0/0.55)]",
        className
      )}
      {...props}
    >
      <defs>
        <linearGradient id={`${id}-tile`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#26262c" />
          <stop offset="0.55" stopColor="#111114" />
          <stop offset="1" stopColor="#08080a" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.25" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="0.8" stopColor="#fff" stopOpacity="0.02" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.1" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.62" r="0.42">
          <stop offset="0" stopColor="#c9ccff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#c9ccff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#d9dadf" />
          <stop offset="1" stopColor="#7d8088" />
        </linearGradient>
        <filter id={`${id}-bevel`} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="blur" />
          <feSpecularLighting
            in="blur"
            surfaceScale="4"
            specularConstant="1.1"
            specularExponent="26"
            lightingColor="#ffffff"
            result="spec"
          >
            <fePointLight x="-60" y="-90" z="140" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="lit" />
          <feComposite in="SourceGraphic" in2="lit" operator="arithmetic" k1="0" k2="1" k3="0.55" k4="0" />
        </filter>
        <clipPath id={`${id}-clip`}>
          <path d={SQUIRCLE} />
        </clipPath>
      </defs>
      <path d={SQUIRCLE} fill={`url(#${id}-tile)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <rect width="1024" height="1024" fill={`url(#${id}-glow)`} />
        <path d={SQUIRCLE} fill="none" stroke={`url(#${id}-rim)`} strokeWidth="6" />
      </g>
      <g
        transform={`translate(246 283) scale(${MARK_SCALE})`}
        fill={bevel ? `url(#${id}-metal)` : "#f2f2f3"}
        filter={bevel ? `url(#${id}-bevel)` : undefined}
      >
        {MARK_PATHS.map((d) => <path key={d} d={d} />)}
      </g>
    </svg>
  )
}
