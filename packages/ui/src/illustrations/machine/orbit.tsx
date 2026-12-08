import { useEffect, useRef } from "react"
import { chainLogo, CHAINS } from "../../assets/logos.ts"
import { mono, ORBIT_CENTRE, Pixels, project, Slab } from "./geometry.tsx"
import type { PixelIconName } from "./pixel-icons.ts"

/* The account's orbits: the infrastructure it talks to on an inner ring, every chain it targets on an outer one. Both
   turn while shown. Each item is drawn twice, behind and in front of the account plate, and only the copy on its side
   of the ellipse is visible, so the rings pass behind the plate and in front of it. */

export { ORBIT_CENTRE }
export const INNER = { rx: 330, ry: 176 } as const
export const OUTER = { rx: 480, ry: 254 } as const

export const CHIPS: ReadonlyArray<readonly [label: string, icon: PixelIconName, angle: number]> = [
  ["PASSKEY", "key", 200],
  ["BUNDLER", "bundle", 80],
  ["PAYMASTER", "gas", 320]
]
const CHIP_W = 54
const CHIP_D = 24
const CHAIN_STEP = 360 / CHAINS.length

export const onRing = (ring: { readonly rx: number; readonly ry: number }, degrees: number) => {
  const a = (degrees * Math.PI) / 180
  // Rounded, so the server and the browser write the same transform (they differ in the last float digit).
  const round = (value: number) => Math.round(value * 100) / 100
  return [round(ORBIT_CENTRE[0] + Math.cos(a) * ring.rx), round(ORBIT_CENTRE[1] + Math.sin(a) * ring.ry)] as const
}
const far = (degrees: number) => Math.sin((degrees * Math.PI) / 180) < 0

interface Rings {
  readonly chipBack: { current: Array<SVGGElement | null> }
  readonly chipFront: { current: Array<SVGGElement | null> }
  readonly spokes: { current: Array<SVGLineElement | null> }
  readonly chainBack: { current: Array<SVGGElement | null> }
  readonly chainFront: { current: Array<SVGGElement | null> }
}

/** Turns both rings while `spinning`, writing positions straight to the DOM. */
export function useOrbits(spinning: boolean): Rings {
  const chipBack = useRef<Array<SVGGElement | null>>([])
  const chipFront = useRef<Array<SVGGElement | null>>([])
  const spokes = useRef<Array<SVGLineElement | null>>([])
  const chainBack = useRef<Array<SVGGElement | null>>([])
  const chainFront = useRef<Array<SVGGElement | null>>([])
  useEffect(() => {
    if (!spinning) return
    let frame = 0
    let inner = 0
    let outer = 0
    let last = performance.now()
    const move = (
      back: SVGGElement | null | undefined,
      front: SVGGElement | null | undefined,
      x: number,
      y: number,
      behind: boolean,
      backOpacity: string
    ) => {
      back?.setAttribute("transform", `translate(${x} ${y})`)
      front?.setAttribute("transform", `translate(${x} ${y})`)
      back?.setAttribute("opacity", behind ? backOpacity : "0")
      front?.setAttribute("opacity", behind ? "0" : "1")
    }
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      inner += dt * 8
      outer -= dt * 4
      CHIPS.forEach(([, , angle], i) => {
        const degrees = angle + inner
        const [x, y] = onRing(INNER, degrees)
        move(chipBack.current[i], chipFront.current[i], x, y, far(degrees), "1")
        spokes.current[i]?.setAttribute("x1", String(x))
        spokes.current[i]?.setAttribute("y1", String(y))
      })
      CHAINS.forEach((_, i) => {
        const degrees = i * CHAIN_STEP + outer
        const [x, y] = onRing(OUTER, degrees)
        move(chainBack.current[i], chainFront.current[i], x, y, far(degrees), "0.5")
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      // Back to the resting positions, where the chips' pointers expect them.
      inner = 0
      outer = 0
      last = performance.now()
      tick(last)
      cancelAnimationFrame(frame)
    }
  }, [spinning])
  return { chipBack, chipFront, spokes, chainBack, chainFront }
}

/** A chip drawn around the origin: its top face centred there, its label below. */
function Chip({ label, icon }: { readonly label: string; readonly icon: PixelIconName }) {
  const [ox, oy] = project(CHIP_W / 2, CHIP_D / 2, 0)
  return (
    <>
      <g transform={`translate(${-ox} ${-oy})`}>
        <Slab
          z={0}
          w={CHIP_W}
          d={CHIP_D}
          t={5}
          skin={{ top: "#0d0e10", right: "#060607", front: "#09090b", edge: "#3a3f44" }}
        >
          <Pixels icon={icon} x={CHIP_W / 2 - 9} y={CHIP_D / 2 - 9} size={2} fill="#c9cbce" />
        </Slab>
      </g>
      <line x1={0} y1={22} x2={0} y2={30} stroke="#3a3f44" />
      <text y={44} textAnchor="middle" fontFamily={mono} fontSize={10} fill="#a1a4a5" letterSpacing={1}>
        {label}
      </text>
    </>
  )
}

/** A chain on the outer ring: its logo in a small dark coin. */
function ChainCoin({ src }: { readonly src: string }) {
  return (
    <>
      <circle r={13} fill="#0b0c0e" stroke="#2f3438" strokeWidth={0.8} />
      <image href={src} x={-7.5} y={-7.5} width={15} height={15} />
    </>
  )
}

interface OrbitPartProps {
  /** `back` is drawn before the account plate, with the ring's path; `front` after it. */
  readonly half: "back" | "front"
  readonly ring: "inner" | "outer"
  readonly rings: Rings
}

/** One half of one ring. */
export function OrbitPart({ half, ring, rings }: OrbitPartProps) {
  const back = half === "back"
  if (ring === "outer") {
    return (
      <g>
        {back && (
          <ellipse cx={ORBIT_CENTRE[0]} cy={ORBIT_CENTRE[1]} rx={OUTER.rx} ry={OUTER.ry} fill="none" stroke="#1c1f23" />
        )}
        {CHAINS.map((chain, i) => {
          const degrees = i * CHAIN_STEP
          const [x, y] = onRing(OUTER, degrees)
          return (
            <g
              key={chain}
              ref={(coin) => {
                ;(back ? rings.chainBack : rings.chainFront).current[i] = coin
              }}
              transform={`translate(${x} ${y})`}
              opacity={far(degrees) === back ? (back ? 0.5 : 1) : 0}
            >
              <ChainCoin src={chainLogo(chain)} />
            </g>
          )
        })}
      </g>
    )
  }
  return (
    <g>
      {back && (
        <>
          <ellipse
            cx={ORBIT_CENTRE[0]}
            cy={ORBIT_CENTRE[1]}
            rx={INNER.rx}
            ry={INNER.ry}
            fill="none"
            stroke="#24282c"
            strokeDasharray="3 6"
          />
          {CHIPS.map(([label, , angle], i) => {
            const [x, y] = onRing(INNER, angle)
            return (
              <line
                key={label}
                ref={(spoke) => {
                  rings.spokes.current[i] = spoke
                }}
                x1={x}
                y1={y}
                x2={ORBIT_CENTRE[0]}
                y2={ORBIT_CENTRE[1]}
                stroke="#2a2e33"
                strokeDasharray="1.5 4"
              />
            )
          })}
        </>
      )}
      {CHIPS.map(([label, icon, angle], i) => {
        const [x, y] = onRing(INNER, angle)
        return (
          <g
            key={label}
            ref={(chip) => {
              ;(back ? rings.chipBack : rings.chipFront).current[i] = chip
            }}
            transform={`translate(${x} ${y})`}
            opacity={far(angle) === back ? 1 : 0}
          >
            <Chip label={label} icon={icon} />
          </g>
        )
      })}
    </g>
  )
}
