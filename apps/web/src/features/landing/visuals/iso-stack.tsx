import { MARK_HEIGHT, MARK_PATHS, MARK_WIDTH } from "@namera-ai/ui/components/brand/mark"
import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"

// An isometric drawing of where Namera sits: the agent's key on top, the policies in the middle, your account below.
// Plates are drawn flat in plate coordinates (P × P) and projected with one matrix, so anything drawn on a plate
// (grids, icons, the mark, edge text) lies on it. Two operations fall through it: one reaches the account, one is
// stopped at the policies.

const P = 200
const T = 9
const C = Math.cos(Math.PI / 6)
const S = 0.5

const project = (x: number, y: number, z: number): readonly [number, number] => [(x - y) * C, (x + y) * S - z]
const points = (...corners: ReadonlyArray<readonly [number, number, number]>) =>
  corners.map(([x, y, z]) => project(x, y, z).join(",")).join(" ")

/** Draws children in the plane of a plate whose top is at height `z`. */
function OnPlate({ z, children }: { readonly z: number; readonly children: ReactNode }) {
  return <g transform={`matrix(${C} ${S} ${-C} ${S} 0 ${-z})`}>{children}</g>
}

interface PlateColors {
  readonly top: string
  readonly right: string
  readonly front: string
  readonly edge: string
}

const ink: PlateColors = { top: "#0b0c0e", right: "#060607", front: "#09090b", edge: "#2f3438" }
const violet: PlateColors = { top: "#7b6cf2", right: "#4a3fb3", front: "#5c50d0", edge: "#a99dff" }

function Plate(
  { z, colors, children }: { readonly z: number; readonly colors: PlateColors; readonly children?: ReactNode }
) {
  return (
    <g>
      <polygon
        points={points([P, 0, z], [P, P, z], [P, P, z - T], [P, 0, z - T])}
        fill={colors.right}
        stroke={colors.edge}
        strokeWidth={0.6}
      />
      <polygon
        points={points([0, P, z], [P, P, z], [P, P, z - T], [0, P, z - T])}
        fill={colors.front}
        stroke={colors.edge}
        strokeWidth={0.6}
      />
      <OnPlate z={z}>
        <rect width={P} height={P} fill={colors.top} stroke={colors.edge} strokeWidth={0.8} />
        {children}
      </OnPlate>
    </g>
  )
}

// Plate contents, in plate coordinates.

function TileGrid({ highlight }: { readonly highlight: readonly [number, number] }) {
  const n = 6
  const gap = 5
  const size = (P - gap * (n + 1)) / n
  return (
    <>
      {Array.from({ length: n * n }, (_, i) => {
        const col = i % n
        const row = Math.floor(i / n)
        const lit = col === highlight[0] && row === highlight[1]
        return (
          <rect
            key={i}
            x={gap + col * (size + gap)}
            y={gap + row * (size + gap)}
            width={size}
            height={size}
            rx={2.5}
            fill={lit ? "#f0f0f0" : "#111316"}
            stroke={lit ? "#f0f0f0" : "#23272b"}
            strokeWidth={0.7}
          />
        )
      })}
    </>
  )
}

const iconStroke = {
  fill: "none",
  stroke: "#15112e",
  strokeWidth: 3.2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
} as const

function PolicyCells() {
  const cell = 74
  const origin = (P - cell * 2 - 12) / 2
  const icons: ReadonlyArray<readonly [name: string, icon: ReactNode]> = [
    // Spend: a coin
    [
      "spend",
      <g key="spend" {...iconStroke}>
        <circle cx={37} cy={37} r={15} />
        <path d="M37 28v18M32 33h7a3 3 0 0 1 0 6h-4a3 3 0 0 0 0 6h7" />
      </g>
    ],
    // Allowed calls: a document with a check
    [
      "call",
      <g key="call" {...iconStroke}>
        <path d="M27 22h14l8 8v22H27z" />
        <path d="M32 40l4 4 8-8" />
      </g>
    ],
    // Rate: a clock
    [
      "rate",
      <g key="rate" {...iconStroke}>
        <circle cx={37} cy={37} r={15} />
        <path d="M37 28v9l6 4" />
      </g>
    ],
    // Deny: a crossed circle
    [
      "deny",
      <g key="deny" {...iconStroke}>
        <circle cx={37} cy={37} r={15} />
        <path d="M27 47l20-20" />
      </g>
    ]
  ]
  return (
    <>
      {icons.map(([name, icon], i) => (
        <g
          key={name}
          transform={`translate(${origin + (i % 2) * (cell + 12)} ${origin + Math.floor(i / 2) * (cell + 12)})`}
        >
          <rect width={cell} height={cell} rx={6} fill="#6b5be6" stroke="#15112e" strokeWidth={1.2} />
          {icon}
        </g>
      ))}
      <text
        x={10}
        y={P - 6}
        fontFamily="JetBrains Mono Variable, monospace"
        fontSize={7.5}
        fill="#15112e"
        letterSpacing={0.6}
      >
        DENY BY DEFAULT
      </text>
    </>
  )
}

function AccountFace() {
  const scale = 82 / MARK_WIDTH
  return (
    <>
      {Array.from(
        { length: 13 * 13 },
        (_, i) => <circle key={i} cx={8 + (i % 13) * 15.3} cy={8 + Math.floor(i / 13) * 15.3} r={0.9} fill="#2a2e33" />
      )}
      <g transform={`translate(${(P - 82) / 2} ${(P - MARK_HEIGHT * scale) / 2}) scale(${scale})`}>
        {MARK_PATHS.map((d) => <path key={d} d={d} fill="#f0f0f0" />)}
      </g>
      <text
        x={10}
        y={P - 6}
        fontFamily="JetBrains Mono Variable, monospace"
        fontSize={7.5}
        fill="#6e7679"
        letterSpacing={0.6}
      >
        KERNEL 3.3 SMART ACCOUNT
      </text>
    </>
  )
}

/** A small cube at the plates' centre, drawn at height 0; its group is moved up and down by CSS. */
function Packet({ tone }: { readonly tone: "allow" | "deny" }) {
  const s = 16
  const at = P / 2 - s / 2
  const top = tone === "allow" ? "#f0f0f0" : "#ff6166"
  return (
    <g>
      <polygon
        points={points([at + s, at, s], [at + s, at + s, s], [at + s, at + s, 0], [at + s, at, 0])}
        fill={tone === "allow" ? "#9ea3a8" : "#b33a3e"}
      />
      <polygon
        points={points([at, at + s, s], [at + s, at + s, s], [at + s, at + s, 0], [at, at + s, 0])}
        fill={tone === "allow" ? "#c9cbce" : "#d9474c"}
      />
      <polygon points={points([at, at, s], [at + s, at, s], [at + s, at + s, s], [at, at + s, s])} fill={top} />
    </g>
  )
}

const LAYERS = [
  { z: 290, name: "Agent", detail: "holds its own session key" },
  { z: 145, name: "Policies", detail: "checked on every operation" },
  { z: 0, name: "Your account", detail: "runs only what passes" }
] as const

export function IsoStack({ className, labels = true }: { readonly className?: string; readonly labels?: boolean }) {
  const [rx, ry] = project(P, 0, 0)
  return (
    <svg
      viewBox={labels ? "-185 -330 580 560" : "-185 -330 370 560"}
      role="img"
      aria-label="An agent's key on top, Namera's policies in the middle, your smart account below. An allowed operation reaches the account; a blocked one stops at the policies."
      className={cn("h-auto w-full overflow-visible", className)}
    >
      <ellipse cx={0} cy={P * S + 34} rx={230} ry={70} fill="none" stroke="#1c2023" strokeDasharray="2 5" />
      <Plate z={0} colors={ink}>
        <AccountFace />
      </Plate>
      {/* Painter's order: each stretch of a fall is drawn under the plate above it. */}
      <g className="animate-[packet-allow-low_7s_linear_infinite] motion-reduce:hidden">
        <Packet tone="allow" />
      </g>
      <Plate z={145} colors={violet}>
        <PolicyCells />
      </Plate>
      <g className="animate-[packet-allow-high_7s_linear_infinite] motion-reduce:hidden">
        <Packet tone="allow" />
      </g>
      <g className="animate-[packet-deny_7s_linear_infinite] motion-reduce:hidden">
        <Packet tone="deny" />
      </g>
      <Plate z={290} colors={ink}>
        <TileGrid highlight={[2, 3]} />
      </Plate>
      {labels && LAYERS.map((layer) => (
        <g key={layer.name}>
          <line x1={rx + 6} y1={ry - layer.z} x2={rx + 52} y2={ry - layer.z} stroke="#3a3f44" strokeDasharray="2 3" />
          <circle cx={rx + 4} cy={ry - layer.z} r={2} fill="#f0f0f0" />
          <text
            x={rx + 60}
            y={ry - layer.z - 2}
            fontFamily="Inter Variable, sans-serif"
            fontSize={13}
            fontWeight={500}
            fill="#f0f0f0"
          >
            {layer.name}
          </text>
          <text
            x={rx + 60}
            y={ry - layer.z + 14}
            fontFamily="JetBrains Mono Variable, monospace"
            fontSize={10}
            fill="#6e7679"
          >
            {layer.detail}
          </text>
        </g>
      ))}
    </svg>
  )
}
