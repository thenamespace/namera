import { MARK_PATHS } from "@namera-ai/ui/components/brand/mark"
import { cn } from "@namera-ai/ui/lib/cn"
import { type CSSProperties, type ReactNode, useId } from "react"

/* Pieces every social artboard is drawn with. Sizes are artboard px. */

/** The 3D object tiles, as stills rendered from the kit's IconTile (public/tiles), so exports can capture them. */
export type TileKind =
  | "account"
  | "activity"
  | "agent"
  | "ask"
  | "biometric"
  | "chains"
  | "gas"
  | "grant"
  | "key"
  | "lanes"
  | "mark"
  | "mcp"
  | "passkey"
  | "policy"
  | "rate"
  | "revoke"
  | "sdk"
  | "sign"
  | "spend"
  | "webhook"

export function TileStill(
  { kind, size, className, style }: {
    readonly kind: TileKind
    readonly size: number
    readonly className?: string
    readonly style?: CSSProperties
  }
) {
  return (
    <img
      src={`/tiles/${kind}.webp`}
      alt=""
      width={size}
      height={size}
      draggable={false}
      // The stills sit on black; lighten drops the black so the tile floats on whatever is behind it.
      className={cn("pointer-events-none select-none mix-blend-lighten", className)}
      style={style}
    />
  )
}

// Film grain as an SVG noise tile, so it survives export (a CSS filter on a pseudo-element would not).
export const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

/** Black artboard with an off-centre pool of light (`pool` is its centre), optional hairline grid and grain. */
export function ArtBg(
  { children, pool = "18% 30%", grid = false, grain = true, className, style }: {
    readonly children?: ReactNode
    readonly pool?: string
    readonly grid?: boolean
    readonly grain?: boolean
    readonly className?: string
    readonly style?: CSSProperties
  }
) {
  return (
    <div
      className={cn("absolute inset-0 overflow-hidden font-sans text-fg-2", className)}
      style={{
        background:
          `radial-gradient(46% 62% at ${pool}, rgb(255 255 255 / 0.055), rgb(255 255 255 / 0.015) 55%, transparent 100%), #000`,
        ...style
      }}
    >
      {grid && (
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.05) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(70% 80% at 70% 50%, #000 10%, transparent 75%)"
          }}
        />
      )}
      {children}
      {grain && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-overlay"
          style={{ backgroundImage: GRAIN }}
        />
      )}
    </div>
  )
}

/** Serif display headline with the heading fade; put one word in <em>. */
export function Headline(
  { children, size = 80, className, style }: {
    readonly children: ReactNode
    readonly size?: number
    readonly className?: string
    readonly style?: CSSProperties
  }
) {
  return (
    <h2
      className={cn(
        "m-0 bg-[linear-gradient(to_right_bottom,#fff_30%,rgb(255_255_255/0.5))] bg-clip-text pb-[0.08em] font-display leading-none font-normal tracking-[-0.012em] text-balance text-transparent [&_em]:pr-[0.04em] [&_em]:italic",
        className
      )}
      style={{ fontSize: size, ...style }}
    >
      {children}
    </h2>
  )
}

/** Mono capitals over a headline: "Docs / Policies". */
export function Kicker({ children, className }: { readonly children: ReactNode; readonly className?: string }) {
  return (
    <span className={cn("font-mono text-[18px] leading-none tracking-[0.08em] text-fg-3 uppercase", className)}>
      {children}
    </span>
  )
}

/** The line along an artboard's bottom: path on the left, a note on the right. */
export function Foot(
  { children, className, style }: {
    readonly children: ReactNode
    readonly className?: string
    readonly style?: CSSProperties
  }
) {
  return (
    <div
      className={cn(
        "absolute inset-x-[72px] bottom-[52px] flex items-center justify-between font-mono text-[20px] leading-none text-fg-3 tabular-nums",
        className
      )}
      style={style}
    >
      {children}
    </div>
  )
}

/**
 * The mark as a lit metal object: white to grey fill with a specular bevel from the top left. `flat` drops the bevel
 * at sizes where it turns to mush.
 */
export function LitMark(
  { size = 200, flat = false, style }: {
    readonly size?: number
    readonly flat?: boolean
    readonly style?: CSSProperties
  }
) {
  const id = useId().replace(/:/g, "")
  return (
    <svg viewBox="-20 -20 220 189" width={size} height={(size * 189) / 220} style={style} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#d9dadf" />
          <stop offset="1" stopColor="#7d8088" />
        </linearGradient>
        <filter id={`${id}b`} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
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
      </defs>
      <g fill={flat ? "#f2f2f3" : `url(#${id}f)`} filter={flat ? undefined : `url(#${id}b)`}>
        {MARK_PATHS.map((d) => <path key={d} d={d} />)}
      </g>
    </svg>
  )
}

/** A continuous-corner squircle (superellipse, n = 5) as an SVG path in a `size` box. */
export function squirclePath(size: number, n = 5, steps = 96): string {
  const r = size / 2
  const points: Array<string> = []
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2
    const c = Math.cos(t)
    const s = Math.sin(t)
    points.push(
      `${(r + r * Math.sign(c) * Math.abs(c) ** (2 / n)).toFixed(2)},${
        (r + r * Math.sign(s) * Math.abs(s) ** (2 / n)).toFixed(2)
      }`
    )
  }
  return `M${points.join("L")}Z`
}

const PILL_TONES = {
  warn: "bg-warn/10 text-warn shadow-[inset_0_0_0_1px_rgb(245_183_78/0.25)]",
  allow: "bg-allow/10 text-allow shadow-[inset_0_0_0_1px_rgb(61_220_151/0.25)]",
  active: "bg-active/10 text-active shadow-[inset_0_0_0_1px_rgb(74_163_255/0.25)]"
} as const

/** A status chip with a lit dot: "Release candidate". Sizes are artboard px. */
export function Pill(
  { children, tone, className, style }: {
    readonly children: ReactNode
    readonly tone: keyof typeof PILL_TONES
    readonly className?: string
    readonly style?: CSSProperties
  }
) {
  return (
    <span
      className={cn(
        "inline-flex h-10 items-center gap-2.5 rounded-xl px-4 font-mono text-[18px] leading-none font-medium",
        PILL_TONES[tone],
        className
      )}
      style={style}
    >
      <i className="size-[9px] rounded-full bg-current" />
      {children}
    </span>
  )
}

/** A hairline that fades out at both ends; place it with `className` or `style`. */
export function Rule(
  { vertical = false, className, style }: {
    readonly vertical?: boolean
    readonly className?: string
    readonly style?: CSSProperties
  }
) {
  return (
    <div
      aria-hidden
      className={cn(
        "absolute",
        vertical
          ? "w-px bg-[linear-gradient(180deg,transparent,rgb(255_255_255/0.14)_20%,rgb(255_255_255/0.14)_80%,transparent)]"
          : "h-px bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.16)_20%,rgb(255_255_255/0.16)_80%,transparent)]",
        className
      )}
      style={style}
    />
  )
}
