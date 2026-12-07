import { MARK_HEIGHT, MARK_PATHS, MARK_WIDTH } from "@namera-ai/ui/components/brand/mark"
import { D, mono, Pixels, points, sans, W } from "./iso-geometry.tsx"
import type { PixelIconName } from "./pixel-icons.ts"

/* What each plate carries: running agents, Namera's policies laid out like a rule, and the account. */

const AGENT_COLS = 8
const AGENT_ROWS = 3
const AGENT_GAP = 5
const TILE_W = (W - AGENT_GAP * (AGENT_COLS + 1)) / AGENT_COLS
const TILE_D = (D - AGENT_GAP * (AGENT_ROWS + 1)) / AGENT_ROWS

/** Agents at work, by tile (column, row): named for their protocol, with its logo. */
const AGENT_TAGS: ReadonlyArray<readonly [name: string, logo: string, col: number, row: number]> = [
  ["Uniswap Agent", "uniswap", 1, 0],
  ["Aave Agent", "aave", 4, 1],
  ["Morpho Agent", "morpho", 2, 2],
  ["Lido Agent", "lido", 6, 2]
]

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
      {AGENT_TAGS.map(([name, logo, col, row]) => {
        const x = AGENT_GAP + col * (TILE_W + AGENT_GAP) + 2
        const y = AGENT_GAP + row * (TILE_D + AGENT_GAP) + TILE_D / 2 - 8
        return (
          <g key={name} transform={`translate(${x} ${y})`}>
            <rect width={78} height={16} rx={3} fill="#060607" stroke="#5c636a" strokeWidth={0.6} />
            <circle cx={9} cy={8} r={5.5} fill="#141418" />
            <image href={`/logos/protocols/${logo}.svg`} x={4.5} y={3.5} width={9} height={9} />
            <text x={18} y={10.8} fontFamily={sans} fontSize={7} fontWeight={500} fill="#e6e7ea">
              {name}
            </text>
          </g>
        )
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

/** A small cube at the plates' centre, drawn at height 0; its group is moved up and down by CSS. */
export function Packet({ tone }: { readonly tone: "allow" | "deny" }) {
  const s = 14
  const x = W / 2 - s / 2
  const y = D / 2 - s / 2
  const [top, right, front] = tone === "allow" ? ["#f0f0f0", "#9ea3a8", "#c9cbce"] : ["#ff6166", "#b33a3e", "#d9474c"]
  return (
    <g>
      <polygon points={points([x + s, y, s], [x + s, y + s, s], [x + s, y + s, 0], [x + s, y, 0])} fill={right} />
      <polygon points={points([x, y + s, s], [x + s, y + s, s], [x + s, y + s, 0], [x, y + s, 0])} fill={front} />
      <polygon points={points([x, y, s], [x + s, y, s], [x + s, y + s, s], [x, y + s, s])} fill={top} />
    </g>
  )
}
