import { type Protocol, protocolLogo } from "../../assets/logos.ts"
import { MARK_HEIGHT, MARK_PATHS, MARK_WIDTH } from "../../components/brand/mark.tsx"
import { D, mono, Pixels, sans, W } from "./geometry.tsx"
import type { PixelIconName } from "./pixel-icons.ts"

/* What each plate carries: running agents, Namera's policies laid out like a rule, and the account. */

const AGENT_COLS = 8
const AGENT_ROWS = 3
const AGENT_GAP = 5
const TILE_W = (W - AGENT_GAP * (AGENT_COLS + 1)) / AGENT_COLS
const TILE_D = (D - AGENT_GAP * (AGENT_ROWS + 1)) / AGENT_ROWS

/** Agents at work, one row of pills per tile row: named for the protocol they use, with its logo. The logo sits on a
    white coin when its mark is dark-on-light (Uniswap's pink reads poorly on black). */
const AGENT_ROWS_OF_TAGS: ReadonlyArray<ReadonlyArray<readonly [name: string, logo: Protocol, light?: boolean]>> = [
  [["Uniswap Agent", "uniswap", true], ["Aave Agent", "aave"], ["Pendle Agent", "pendle"]],
  [["Morpho Agent", "morpho"], ["Euler Agent", "euler"], ["Curve Agent", "curve"]],
  [["Lido Agent", "lido"], ["Compound Agent", "compound"], ["1inch Agent", "1inch"]]
]
const TAG_H = 16
// Inter Medium at 7 units runs about 4.1 units per character; the pill pads the text evenly on both ends.
const tagWidth = (name: string) => Math.round(26 + name.length * 4.1)

function AgentTag(
  { light = false, logo, name }: {
    readonly name: string
    readonly logo: Protocol
    readonly light?: boolean | undefined
  }
) {
  const width = tagWidth(name)
  return (
    <>
      <rect width={width} height={TAG_H} rx={TAG_H / 2} fill="#060607" stroke="#5c636a" strokeWidth={0.6} />
      <circle cx={8.5} cy={8} r={5.5} fill={light ? "#ffffff" : "#16171b"} />
      <image href={protocolLogo(logo)} x={4.5} y={4} width={8} height={8} />
      <text x={18} y={10.6} fontFamily={sans} fontSize={7} fontWeight={500} fill="#e6e7ea">
        {name}
      </text>
    </>
  )
}

export function AgentFace() {
  const lights = new Set([3, 10, 15, 21])
  return (
    <>
      {Array.from({ length: AGENT_COLS * AGENT_ROWS }, (_, i) => {
        const x = AGENT_GAP + (i % AGENT_COLS) * (TILE_W + AGENT_GAP)
        const y = AGENT_GAP + Math.floor(i / AGENT_COLS) * (TILE_D + AGENT_GAP)
        return (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width={TILE_W} height={TILE_D} rx={2} fill="#101114" stroke="#1d2024" strokeWidth={0.6} />
            <rect x={x + 4} y={y + 5} width={TILE_W * 0.45} height={2} fill="#24282d" />
            <rect x={x + 4} y={y + 10} width={TILE_W * 0.3} height={2} fill="#1d2024" />
            {lights.has(i) && <rect x={x + TILE_W - 7} y={y + TILE_D - 7} width={3} height={3} fill="#f0f0f0" />}
          </g>
        )
      })}
      {AGENT_ROWS_OF_TAGS.map((tags, row) => {
        // Spread each row's pills evenly, offset row by row so they don't stack in columns.
        const total = tags.reduce((sum, [name]) => sum + tagWidth(name), 0)
        const gap = (W - 24 - total) / tags.length
        let x = 12 + gap * (row === 1 ? 0.15 : row === 2 ? 0.75 : 0.45)
        const y = AGENT_GAP + row * (TILE_D + AGENT_GAP) + TILE_D / 2 - TAG_H / 2
        return tags.map(([name, logo, light]) => {
          const at = x
          x += tagWidth(name) + gap
          return (
            <g key={name} transform={`translate(${at} ${y})`}>
              <AgentTag name={name} logo={logo} light={light} />
            </g>
          )
        })
      })}
    </>
  )
}

/** Namera's plate, left to right: the mark, then one segment per kind of policy. */
export const SEGMENTS: ReadonlyArray<readonly [label: string, icon: PixelIconName | null]> = [
  ["NAMERA", null],
  ["SPEND LIMITS", "spend"],
  ["ALLOWED CALLS", "calls"],
  ["RATE LIMITS", "rate"],
  ["SIGNING", "sign"],
  ["CUSTOM", "custom"]
]
export const SEGMENT_W = W / SEGMENTS.length

// The policies, with ruler ticks along both long edges, like a measuring rule.
export function PolicyFace() {
  const ink = "#15161a"
  const markScale = 40 / MARK_WIDTH
  return (
    <g>
      {Array.from({ length: Math.floor(W / 5) + 1 }, (_, i) => {
        const x = i * 5
        const long = i % 5 === 0 ? 7 : 3.5
        return (
          <g key={x}>
            <line x1={x} y1={0} x2={x} y2={long} stroke={ink} strokeWidth={0.7} />
            <line x1={x} y1={D} x2={x} y2={D - long} stroke={ink} strokeWidth={0.7} />
          </g>
        )
      })}
      {SEGMENTS.map(([label, icon], i) => (
        <g key={label}>
          {i > 0 && <line x1={i * SEGMENT_W} y1={8} x2={i * SEGMENT_W} y2={D - 8} stroke={ink} strokeWidth={0.8} />}
          {icon === null
            ? (
              <g
                transform={`translate(${SEGMENT_W / 2 - 20} ${
                  D / 2 - (MARK_HEIGHT * markScale) / 2 - 6
                }) scale(${markScale})`}
              >
                {MARK_PATHS.map((d) => <path key={d} d={d} fill={ink} />)}
              </g>
            )
            : <Pixels icon={icon} x={i * SEGMENT_W + SEGMENT_W / 2 - 16} y={D / 2 - 22} size={3.6} fill={ink} />}
          <text x={i * SEGMENT_W + 5} y={D - 12} fontFamily={mono} fontSize={6} fill={ink} letterSpacing={0.5}>
            {label}
          </text>
        </g>
      ))}
    </g>
  )
}

/** The account's two parts, as [label, icon, x] in plate units; each spans half the plate. */
export const ACCOUNT_ZONES: ReadonlyArray<readonly [label: string, icon: PixelIconName, x: number]> = [
  ["SMART ACCOUNT", "shield", 24],
  ["SMART SESSIONS", "key", W / 2 + 6]
]
export const ZONE_W = W / 2 - 30

// Your account: a pixel border around the two parts that matter.
export function AccountFace() {
  const cell = 6
  const border: Array<readonly [number, number]> = []
  for (let x = 0; x < W; x += cell) {
    for (const y of [0, cell, D - cell * 2, D - cell]) if (((x + y) / cell) % 2 === 0) border.push([x, y])
  }
  for (let y = cell * 2; y < D - cell * 2; y += cell) {
    for (const x of [0, cell, W - cell * 2, W - cell]) if (((x + y) / cell) % 2 === 0) border.push([x, y])
  }
  return (
    <>
      {border.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width={cell} height={cell} fill="#1c1f23" />)}
      {ACCOUNT_ZONES.map(([label, icon, x]) => (
        <g key={label}>
          <rect x={x} y={24} width={ZONE_W} height={D - 48} fill="#08090a" stroke="#2a2e33" strokeWidth={0.6} />
          <Pixels icon={icon} x={x + 14} y={38} size={3} fill="#7c838a" />
          <text x={x + 14} y={D - 34} fontFamily={mono} fontSize={7} fill="#c9cbce" letterSpacing={0.6}>
            {label}
          </text>
        </g>
      ))}
    </>
  )
}
