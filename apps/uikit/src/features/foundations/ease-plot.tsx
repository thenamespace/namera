import { CopyToken } from "./copy-token.tsx"

/** Samples a CSS easing, `cubic-bezier()` or `linear()`, into [progress, value] points. */
function sampleEasing(value: string): ReadonlyArray<readonly [number, number]> {
  const bezier = /cubic-bezier\(([^)]+)\)/.exec(value)
  if (bezier?.[1] !== undefined) {
    const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = bezier[1].split(",").map(Number)
    const at = (t: number, p1: number, p2: number) => 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3
    return Array.from({ length: 61 }, (_, i) => [at(i / 60, x1, x2), at(i / 60, y1, y2)] as const)
  }
  const linear = /linear\((.+)\)/.exec(value)
  if (linear?.[1] === undefined) return [[0, 0], [1, 1]]
  const stops = linear[1].split(",").map((stop) => {
    const [output = "0", at] = stop.trim().split(/\s+/)
    return { output: Number(output), at: at === undefined ? undefined : Number.parseFloat(at) / 100 }
  })
  // Stops without a position sit evenly between their positioned neighbours, as CSS places them.
  const first = stops[0]
  const last = stops.at(-1)
  if (first !== undefined) first.at ??= 0
  if (last !== undefined) last.at ??= 1
  for (let i = 1; i < stops.length; i++) {
    if (stops[i]?.at !== undefined) continue
    let j = i
    while (stops[j]?.at === undefined) j++
    const from = stops[i - 1]?.at ?? 0
    const to = stops[j]?.at ?? 1
    for (let k = i; k < j; k++) {
      const stop = stops[k]
      if (stop !== undefined) stop.at = from + ((to - from) * (k - i + 1)) / (j - i + 1)
    }
  }
  return stops.map((stop) => [stop.at ?? 0, stop.output] as const)
}

const W = 160
const H = 120
// Values from -0.25 to 1.25 fill the plot, so overshoot shows.
const y = (value: number) => H - ((value + 0.25) / 1.5) * H

export interface EasePlotProps {
  readonly name: string
  /** The token's value, as theme.css defines it. */
  readonly value: string
  /** The Tailwind utility that applies it, e.g. `ease-glide`; a literal so Tailwind generates it. */
  readonly utility: string
  readonly use: string
  /** Where the marker is: at rest (false) or arrived (true). */
  readonly arrived: boolean
}

/** One easing curve, plotted, with a marker that travels on the real token. */
export function EasePlot({ name, value, utility, use, arrived }: EasePlotProps) {
  const path = sampleEasing(value)
    .map(([px, py], i) => `${i === 0 ? "M" : "L"}${(px * W).toFixed(2)} ${y(py).toFixed(2)}`)
    .join(" ")
  return (
    <div className="surface-card grid gap-4 rounded-2xl p-4">
      <div className="relative pr-6">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" className="block h-28 w-full">
          <line x1="0" x2={W} y1={y(0)} y2={y(0)} className="stroke-line-2" vectorEffect="non-scaling-stroke" />
          <line x1="0" x2={W} y1={y(1)} y2={y(1)} className="stroke-line-2" vectorEffect="non-scaling-stroke" />
          <path d={path} fill="none" className="stroke-fg-1" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <span
          className="absolute right-0 w-2"
          style={{ top: `${(y(1) / H) * 100}%`, bottom: `${100 - (y(0) / H) * 100}%` }}
        >
          <span
            className={`absolute inset-0 transition-transform duration-(--duration-enter) ${utility}`}
            style={{ transform: arrived ? "translateY(-100%)" : "none" }}
          >
            <i className="absolute -bottom-1 left-0 size-2 rounded-full bg-fg-1" />
          </span>
        </span>
      </div>
      <div className="grid gap-0.5">
        <CopyToken label={`--ease-${name}`} className="justify-self-start text-fg-1" />
        <span className="text-[12.5px] text-fg-3">{use}</span>
      </div>
    </div>
  )
}
