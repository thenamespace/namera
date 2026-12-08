import { GRAIN } from "../art.tsx"
import { fieldStill, surfaceStill } from "./art-library.ts"
import type { BackdropSettings } from "./composition.ts"
import { Still } from "./still.tsx"

/** A seeded random source, so a pattern seed always draws the same lines. */
function seeded(seed: number) {
  let state = Math.floor(seed) >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

/**
 * Hairlines that run across the board in steps, with a short lit tick at each corner: the drafting lines Resend lays
 * behind its tiles. Paths in artboard px.
 */
function stepPaths(w: number, h: number, seed: number) {
  const random = seeded(seed)
  const lines: Array<string> = []
  const ticks: Array<string> = []
  for (let i = 0; i < 4; i++) {
    let x = -20
    let y = h * (0.15 + 0.7 * random())
    const rise = random() < 0.5 ? -1 : 1
    const parts = [`M${x} ${y.toFixed(1)}`]
    while (x < w + 20) {
      x += w * (0.07 + 0.11 * random())
      parts.push(`H${x.toFixed(1)}`)
      ticks.push(`M${(x - Math.min(18, w * 0.015)).toFixed(1)} ${y.toFixed(1)}H${x.toFixed(1)}`)
      y += rise * h * (0.04 + 0.07 * random())
      parts.push(`V${y.toFixed(1)}`)
    }
    lines.push(parts.join(""))
  }
  return { lines, ticks }
}

/** The charcoal ground: tone, a generative surface, a path-traced field, a beam of light, steps and a vignette. */
export function Backdrop(
  { settings, w, h, unit }: {
    readonly settings: BackdropSettings
    readonly w: number
    readonly h: number
    readonly unit: number
  }
) {
  const b = settings
  const steps = b.steps ? stepPaths(w, h, b.seed) : undefined
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden" style={{ background: `hsl(240 4% ${b.tone}%)` }}>
      {b.surface !== "" && (
        <Still
          key={b.surface}
          src={surfaceStill(b.surface)}
          name=""
          placeholder={false}
          className="absolute inset-0 size-full object-cover"
          style={{ opacity: b.surfaceOpacity }}
        />
      )}
      {b.field !== "" && (
        <Still
          key={b.field}
          src={fieldStill(b.field)}
          name=""
          placeholder={false}
          className="absolute inset-0 size-full object-cover mix-blend-lighten"
          style={{
            opacity: b.fieldOpacity,
            objectPosition: `${b.fieldX}% ${b.fieldY}%`,
            transform: `scale(${b.fieldScale})`,
            transformOrigin: `${b.fieldX}% ${b.fieldY}%`,
            filter: b.blur > 0 ? `blur(${b.blur * unit}px)` : undefined
          }}
        />
      )}
      {steps !== undefined && (
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          className="absolute inset-0"
          style={{ maskImage: "radial-gradient(60% 70% at 50% 45%, #000 20%, transparent 85%)" }}
        >
          <g fill="none" strokeWidth={Math.max(1, unit)}>
            {steps.lines.map((d) => <path key={d} d={d} stroke="rgb(255 255 255 / 0.11)" />)}
            {steps.ticks.map((d) => (
              <path key={d} d={d} stroke="rgb(255 255 255 / 0.7)" strokeWidth={Math.max(1.5, unit * 1.5)} />
            ))}
          </g>
        </svg>
      )}
      {b.beam && (
        <>
          {/* A wide, soft shaft of light falling from above, and the haze where it lands. */}
          <div
            className="absolute -top-[40%] h-[150%] w-[38%]"
            style={{
              left: `${b.beamX - 19}%`,
              transform: `rotate(${b.beamAngle}deg)`,
              filter: `blur(${40 * unit}px)`,
              background: `linear-gradient(180deg, rgb(255 255 255 / ${0.3 * b.beamStrength}), rgb(255 255 255 / ${
                0.07 * b.beamStrength
              }) 60%, transparent)`
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(70% 60% at ${b.beamX}% -10%, rgb(255 255 255 / ${
                0.12 * b.beamStrength
              }), transparent 70%)`
            }}
          />
        </>
      )}
      {b.vignette > 0 && (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(120% 90% at 50% 50%, transparent 45%, rgb(0 0 0 / ${b.vignette}))`
          }}
        />
      )}
    </div>
  )
}

/** Film grain over the whole board, text and objects included, as on a photographed print. */
export function Grain({ amount, unit }: { readonly amount: number; readonly unit: number }) {
  if (amount <= 0) return null
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 mix-blend-overlay"
      style={{ backgroundImage: GRAIN, opacity: amount, backgroundSize: `${160 * unit}px` }}
    />
  )
}
