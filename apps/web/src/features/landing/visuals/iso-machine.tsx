import { MARK_HEIGHT, MARK_PATHS, MARK_WIDTH } from "@namera-ai/ui/components/brand/mark"
import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"
import { PIXEL_ICONS, type PixelIconName } from "./pixel-icons.ts"

// Namera, drawn as a machine in isometric layers: your agents on top, Namera's policies in the middle, your account
// underneath, with the infrastructure it talks to on an orbit around it. Plates are drawn flat in plate coordinates
// (W × D) and projected with one matrix, so grids, icons and edge labels lie on their plates. `stage` focuses it for a
// scroll-driven story: 1 the agents, 2 the policies, 3 the account and its orbit. Everything is always drawn; parts
// out of focus are dimmed.

const W = 330
const D = 140
const T = 8
const C = Math.cos(Math.PI / 6)
const S = 0.5
const Z = { account: 0, policy: 120, agent: 240 } as const

const project = (x: number, y: number, z: number): readonly [number, number] => [(x - y) * C, (x + y) * S - z]
const points = (...corners: ReadonlyArray<readonly [number, number, number]>) =>
  corners.map(([x, y, z]) => project(x, y, z).join(",")).join(" ")

const mono = "JetBrains Mono Variable, ui-monospace, monospace"
const sans = "Inter Variable, sans-serif"

function OnPlate({ z, children }: { readonly z: number; readonly children: ReactNode }) {
  return <g transform={`matrix(${C} ${S} ${-C} ${S} 0 ${-z})`}>{children}</g>
}

interface Skin {
  readonly top: string
  readonly right: string
  readonly front: string
  readonly edge: string
}

function Slab(
  { z, w = W, d = D, t = T, x = 0, y = 0, skin, children }: {
    readonly z: number
    readonly w?: number
    readonly d?: number
    readonly t?: number
    readonly x?: number
    readonly y?: number
    readonly skin: Skin
    readonly children?: ReactNode
  }
) {
  return (
    <g>
      <polygon
        className="transition-[fill] duration-700"
        points={points([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z - t], [x + w, y, z - t])}
        fill={skin.right}
        stroke={skin.edge}
        strokeWidth={0.6}
      />
      <polygon
        className="transition-[fill] duration-700"
        points={points([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z - t], [x, y + d, z - t])}
        fill={skin.front}
        stroke={skin.edge}
        strokeWidth={0.6}
      />
      <OnPlate z={z}>
        <rect
          className="transition-[fill] duration-700"
          x={x}
          y={y}
          width={w}
          height={d}
          fill={skin.top}
          stroke={skin.edge}
          strokeWidth={0.7}
        />
        {children}
      </OnPlate>
    </g>
  )
}

function Pixels(
  { icon, x, y, size, fill }: {
    readonly icon: PixelIconName
    readonly x: number
    readonly y: number
    readonly size: number
    readonly fill: string
  }
) {
  const cells = PIXEL_ICONS[icon].flatMap((row, r) =>
    [...row].flatMap((cell, c) => (cell === "#" ? [{ px: x + c * size, py: y + r * size }] : []))
  )
  return (
    <g>
      {cells.map(({ px, py }) => <rect key={`${px},${py}`} x={px} y={py} width={size} height={size} fill={fill} />)}
    </g>
  )
}

// The agents: a grid of running agents, each a small window; one carries a live task.
function AgentFace() {
  const cols = 8
  const rows = 3
  const gap = 5
  const tw = (W - gap * (cols + 1)) / cols
  const th = (D - gap * (rows + 1)) / rows
  const lights = new Set([2, 9, 13, 20])
  return (
    <>
      {Array.from({ length: cols * rows }, (_, i) => {
        const col = i % cols
        const row = Math.floor(i / cols)
        const x = gap + col * (tw + gap)
        const y = gap + row * (th + gap)
        const live = i === 11
        return (
          <g key={`${col}-${row}`}>
            <rect
              x={x}
              y={y}
              width={tw}
              height={th}
              rx={2}
              fill={live ? "#1a1c20" : "#101114"}
              stroke={live ? "#5c636a" : "#1d2024"}
              strokeWidth={0.6}
            />
            <rect x={x + 4} y={y + 5} width={tw * 0.45} height={2} fill="#24282d" />
            <rect x={x + 4} y={y + 10} width={tw * 0.3} height={2} fill="#1d2024" />
            {lights.has(i) && <rect x={x + tw - 7} y={y + th - 7} width={3} height={3} fill="#f0f0f0" />}
          </g>
        )
      })}
      <g transform={`translate(${gap + 3 * (tw + gap) - 18} ${gap + (th + gap) + th / 2 - 7})`}>
        <rect width={98} height={14} fill="#050506" stroke="#8a9197" strokeWidth={0.5} />
        <text x={5} y={9.5} fontFamily={mono} fontSize={6} fill="#c9cbce" letterSpacing={0.2}>
          trading-agent buy 25 USDC
        </text>
      </g>
    </>
  )
}

const SEGMENTS: ReadonlyArray<readonly [label: string, icon: PixelIconName | null]> = [
  ["NAMERA", null],
  ["SPEND LIMITS", "spend"],
  ["ALLOWED CALLS", "calls"],
  ["RATE LIMITS", "rate"],
  ["SIGNING", "sign"]
]

// The policies: five segments with ruler ticks along both long edges, like a measuring rule.
function PolicyFace({ lit }: { readonly lit: boolean }) {
  const seg = W / SEGMENTS.length
  const ink = lit ? "#15161a" : "#3a3e46"
  const markScale = 42 / MARK_WIDTH
  return (
    <g className="transition-opacity duration-700" opacity={lit ? 1 : 0.55}>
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
          {i > 0 && <line x1={i * seg} y1={8} x2={i * seg} y2={D - 8} stroke={ink} strokeWidth={0.8} />}
          {icon === null
            ? (
              <g
                transform={`translate(${seg / 2 - 21} ${
                  D / 2 - (MARK_HEIGHT * markScale) / 2 - 6
                }) scale(${markScale})`}
              >
                {MARK_PATHS.map((d) => <path key={d} d={d} fill={ink} />)}
              </g>
            )
            : <Pixels icon={icon} x={i * seg + seg / 2 - 18} y={D / 2 - 24} size={4} fill={ink} />}
          <text x={i * seg + 5} y={D - 12} fontFamily={mono} fontSize={6.2} fill={ink} letterSpacing={0.5}>
            {label}
          </text>
        </g>
      ))}
    </g>
  )
}

// Your account: a pixel border around the two parts that matter.
function AccountFace() {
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
      {([["SMART ACCOUNT", "shield", 24], ["SMART SESSIONS", "key", W / 2 + 6]] as const).map(([label, icon, x]) => (
        <g key={label}>
          <rect x={x} y={24} width={W / 2 - 30} height={D - 48} fill="#08090a" stroke="#2a2e33" strokeWidth={0.6} />
          <Pixels icon={icon} x={x + 14} y={38} size={3} fill="#7c838a" />
          <text x={x + 14} y={D - 34} fontFamily={mono} fontSize={7} fill="#c9cbce" letterSpacing={0.6}>
            {label}
          </text>
        </g>
      ))}
    </>
  )
}

const ORBIT = { cx: project(W / 2, D / 2, 0)[0], cy: project(W / 2, D / 2, 0)[1] + 10, rx: 318, ry: 168 }

const CHIPS: ReadonlyArray<readonly [label: string, icon: PixelIconName, angle: number]> = [
  ["PASSKEY", "key", 200],
  ["BUNDLER", "bundle", 150],
  ["PAYMASTER", "gas", 30],
  ["5 CHAINS", "chains", -20]
]

function Chip(
  { label, icon, angle }: { readonly label: string; readonly icon: PixelIconName; readonly angle: number }
) {
  const a = (angle * Math.PI) / 180
  const sx = ORBIT.cx + Math.cos(a) * ORBIT.rx
  const sy = ORBIT.cy + Math.sin(a) * ORBIT.ry
  const w = 54
  const d = 24
  // Place the chip so its top face is centred on the orbit point.
  const [ox, oy] = project(w / 2, d / 2, 0)
  return (
    <g>
      <line x1={sx} y1={sy} x2={ORBIT.cx} y2={ORBIT.cy} stroke="#2a2e33" strokeDasharray="1.5 4" />
      <g transform={`translate(${sx - ox} ${sy - oy})`}>
        <Slab z={0} w={w} d={d} t={5} skin={{ top: "#0d0e10", right: "#060607", front: "#09090b", edge: "#3a3f44" }}>
          <Pixels icon={icon} x={w / 2 - 9} y={d / 2 - 9} size={2} fill="#c9cbce" />
        </Slab>
      </g>
      <line x1={sx} y1={sy + 22} x2={sx} y2={sy + 30} stroke="#3a3f44" />
      <text x={sx} y={sy + 44} textAnchor="middle" fontFamily={mono} fontSize={10} fill="#a1a4a5" letterSpacing={1}>
        {label}
      </text>
    </g>
  )
}

/** A small cube at the plates' centre, drawn at height 0; its group is moved up and down by CSS. */
function Packet({ tone }: { readonly tone: "allow" | "deny" }) {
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

const ink: Skin = { top: "#0b0c0e", right: "#060607", front: "#09090b", edge: "#2f3438" }
// Namera's plate: lit silver once it is in play, dark before.
const silver: Skin = { top: "#e2e4ea", right: "#9a9ea9", front: "#bfc3cc", edge: "#ffffff" }
const silverDim: Skin = { top: "#1a1c21", right: "#0e0f12", front: "#141519", edge: "#3a3e46" }

export interface IsoMachineProps {
  /** Which part is in focus: 1 agents, 2 policies, 3 everything (the account and its orbit). */
  readonly stage?: 1 | 2 | 3
  readonly className?: string
}

export function IsoMachine({ stage = 3, className }: IsoMachineProps) {
  // Opacity of each part per stage (1, 2, 3): the part in focus is full, the rest recede.
  const fade = (levels: readonly [number, number, number]) => ({
    className: "transition-opacity duration-700 ease-(--ease-glide)",
    opacity: levels[stage - 1]
  })
  const account = fade([0.3, 0.45, 1])
  const orbit = fade([0.12, 0.2, 1])
  // The agents plate sits in front of the rest, so it never dims: see-through, it would show the plates behind.
  const agents = fade([1, 1, 1])
  const flow = fade([0, 1, 1])
  return (
    <svg
      viewBox="-280 -275 740 640"
      role="img"
      aria-label="Your agents on top, Namera's policies in the middle, your smart account underneath, with passkeys, bundlers, paymasters and chains around it. Operations from an agent pass through the policies before they reach the account."
      className={cn("h-auto w-full overflow-visible", className)}
    >
      <g {...orbit}>
        <ellipse
          cx={ORBIT.cx}
          cy={ORBIT.cy}
          rx={ORBIT.rx}
          ry={ORBIT.ry}
          fill="none"
          stroke="#24282c"
          strokeDasharray="3 6"
        />
        {CHIPS.filter(([, , angle]) => Math.sin((angle * Math.PI) / 180) < 0).map(([label, icon, angle]) => (
          <Chip key={label} label={label} icon={icon} angle={angle} />
        ))}
      </g>
      <g {...account}>
        <Slab z={Z.account} skin={ink}>
          <AccountFace />
        </Slab>
      </g>
      <g {...flow} className={cn(flow.className, "motion-reduce:hidden")}>
        <g className="animate-[machine-allow-low_8s_linear_infinite]">
          <Packet tone="allow" />
        </g>
      </g>
      {/* Namera's plate: dark until the story reaches it, then lit. */}
      <Slab z={Z.policy} skin={stage >= 2 ? silver : silverDim}>
        <PolicyFace lit={stage >= 2} />
      </Slab>
      <g {...flow} className={cn(flow.className, "motion-reduce:hidden")}>
        <g className="animate-[machine-allow-high_8s_linear_infinite]">
          <Packet tone="allow" />
        </g>
        <g className="animate-[machine-deny_8s_linear_infinite]">
          <Packet tone="deny" />
        </g>
      </g>
      <g {...agents}>
        <Slab z={Z.agent} skin={ink}>
          <AgentFace />
        </Slab>
      </g>
      <g {...orbit}>
        {CHIPS.filter(([, , angle]) => Math.sin((angle * Math.PI) / 180) >= 0).map(([label, icon, angle]) => (
          <Chip key={label} label={label} icon={icon} angle={angle} />
        ))}
      </g>
      <g {...agents}>
        <text
          x={project(0, 0, Z.agent)[0] - 4}
          y={project(0, 0, Z.agent)[1] - 14}
          fontFamily={mono}
          fontSize={10}
          fill="#6e7679"
          letterSpacing={1}
        >
          YOUR AGENTS
        </text>
      </g>
      <g {...fade([0.4, 1, 1])}>
        <text
          x={project(W, 0, Z.policy)[0] + 14}
          y={project(W, 0, Z.policy)[1] + 4}
          fontFamily={sans}
          fontSize={12}
          fontWeight={500}
          fill="#e2e4ea"
        >
          Namera
        </text>
      </g>
    </svg>
  )
}
