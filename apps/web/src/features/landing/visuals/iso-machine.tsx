import { MARK_HEIGHT, MARK_PATHS, MARK_WIDTH } from "@namera-ai/ui/components/brand/mark"
import { cn } from "@namera-ai/ui/lib/cn"
import { type ReactNode, useEffect, useRef } from "react"
import { PIXEL_ICONS, type PixelIconName } from "./pixel-icons.ts"

// Namera, drawn as a machine in isometric layers: your agents on top, Namera's policies in the middle, your account
// underneath, with the infrastructure it talks to on an orbit around it. Plates are drawn flat in plate coordinates
// (W × D) and projected with one matrix, so grids, icons and edge labels lie on their plates. `stage` builds it for a
// scroll-driven story: 1 the agents, 2 Namera's policies slide in, 3 the account arrives and its orbit opens and turns.
// Pointer callouts name each layer as it lands.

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
function PolicyFace() {
  const seg = W / SEGMENTS.length
  const ink = "#15161a"
  const markScale = 42 / MARK_WIDTH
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
  ["BUNDLER", "bundle", 130],
  ["PAYMASTER", "gas", 40],
  ["5 CHAINS", "chains", -50]
]

const CHIP_W = 54
const CHIP_D = 24
const orbitPoint = (degrees: number): readonly [number, number] => {
  const a = (degrees * Math.PI) / 180
  return [ORBIT.cx + Math.cos(a) * ORBIT.rx, ORBIT.cy + Math.sin(a) * ORBIT.ry]
}
// A chip lies behind the account while on the far half of the orbit.
const behind = (degrees: number) => Math.sin((degrees * Math.PI) / 180) < 0

/** A chip drawn around the origin: its top face centred there, its label below. */
function ChipBody({ label, icon }: { readonly label: string; readonly icon: PixelIconName }) {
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

/**
 * Turns the orbit: while `spinning`, moves each chip along the ellipse by writing transforms straight to the DOM.
 * Every chip is drawn twice, behind and in front of the account plate, and only the copy on its side shows.
 */
function useOrbit(spinning: boolean) {
  const back = useRef<Array<SVGGElement | null>>([])
  const front = useRef<Array<SVGGElement | null>>([])
  const spokes = useRef<Array<SVGLineElement | null>>([])
  useEffect(() => {
    if (!spinning) return
    let frame = 0
    let turn = 0
    let last = performance.now()
    const tick = (now: number) => {
      turn += ((now - last) / 1000) * 9
      last = now
      CHIPS.forEach(([, , angle], i) => {
        const degrees = angle + turn
        const [x, y] = orbitPoint(degrees)
        const far = behind(degrees)
        back.current[i]?.setAttribute("transform", `translate(${x} ${y})`)
        front.current[i]?.setAttribute("transform", `translate(${x} ${y})`)
        back.current[i]?.setAttribute("opacity", far ? "1" : "0")
        front.current[i]?.setAttribute("opacity", far ? "0" : "1")
        spokes.current[i]?.setAttribute("x1", String(x))
        spokes.current[i]?.setAttribute("y1", String(y))
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [spinning])
  return { back, front, spokes }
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

interface CalloutProps {
  /** The point on the drawing it marks. */
  readonly at: readonly [number, number]
  /** Leader length: long enough to clear the orbit. */
  readonly reach?: number
  readonly side: "left" | "right"
  readonly title: string
  readonly body: string
  readonly shown: boolean
}

/** A pointer: a dot on the part, a hairline out to the side, and two lines of text. */
function Callout({ at: [x, y], body, reach = 56, shown, side, title }: CalloutProps) {
  const dir = side === "left" ? -1 : 1
  const end = x + dir * reach
  const anchor = side === "left" ? "end" : "start"
  return (
    <g
      className="transition-[opacity,translate] duration-700 ease-(--ease-glide)"
      opacity={shown ? 1 : 0}
      style={{ translate: shown ? "0 0" : `${dir * -12}px 0` }}
    >
      <circle cx={x} cy={y} r={2.6} fill="#f0f0f0" />
      <circle cx={x} cy={y} r={6} fill="none" stroke="#f0f0f0" strokeOpacity={0.3} />
      <line x1={x + dir * 8} y1={y} x2={end} y2={y} stroke="#f0f0f0" strokeOpacity={0.35} />
      <text
        x={end + dir * 8}
        y={y - 3}
        textAnchor={anchor}
        fontFamily={sans}
        fontSize={18}
        fontWeight={500}
        fill="#f0f0f0"
      >
        {title}
      </text>
      <text x={end + dir * 8} y={y + 17} textAnchor={anchor} fontFamily={sans} fontSize={13} fill="#8b9096">
        {body}
      </text>
    </g>
  )
}

const ink: Skin = { top: "#0b0c0e", right: "#060607", front: "#09090b", edge: "#2f3438" }
// Namera's plate, lit silver.
const silver: Skin = { top: "#e2e4ea", right: "#9a9ea9", front: "#bfc3cc", edge: "#ffffff" }

export interface IsoMachineProps {
  /** How far it is built: 1 the agents, 2 with Namera's policies, 3 with the account and its orbit. */
  readonly stage?: 1 | 2 | 3
  /** Turn the orbit once it is shown. */
  readonly spin?: boolean
  readonly className?: string
}

export function IsoMachine({ className, spin = false, stage = 3 }: IsoMachineProps) {
  const orbit = useOrbit(spin && stage === 3)
  // Each part slides up into place and fades in when its stage arrives.
  const enter = (from: 1 | 2 | 3, rise: number) => ({
    className: "transition-[opacity,translate] duration-[900ms] ease-(--ease-glide)",
    opacity: stage >= from ? 1 : 0,
    style: { translate: stage >= from ? "0 0" : `0 ${rise}px` }
  })
  const orbitIn = {
    className: "transition-[opacity,scale] duration-[1200ms] ease-(--ease-glide)",
    opacity: stage >= 3 ? 1 : 0,
    style: { scale: stage >= 3 ? "1" : "0.7", transformOrigin: `${ORBIT.cx}px ${ORBIT.cy}px` }
  }
  return (
    <svg
      viewBox="-460 -300 1130 660"
      role="img"
      aria-label="Your agents on top, Namera's policies in the middle, your smart account underneath, with passkeys, bundlers, paymasters and chains around it. Operations from an agent pass through the policies before they reach the account."
      className={cn("h-auto w-full overflow-visible", className)}
    >
      <g {...orbitIn}>
        <ellipse
          cx={ORBIT.cx}
          cy={ORBIT.cy}
          rx={ORBIT.rx}
          ry={ORBIT.ry}
          fill="none"
          stroke="#24282c"
          strokeDasharray="3 6"
        />
        {CHIPS.map(([label, , angle], i) => {
          const [x, y] = orbitPoint(angle)
          return (
            <line
              key={label}
              ref={(spoke) => {
                orbit.spokes.current[i] = spoke
              }}
              x1={x}
              y1={y}
              x2={ORBIT.cx}
              y2={ORBIT.cy}
              stroke="#2a2e33"
              strokeDasharray="1.5 4"
            />
          )
        })}
        {CHIPS.map(([label, icon, angle], i) => {
          const [x, y] = orbitPoint(angle)
          return (
            <g
              key={label}
              ref={(chip) => {
                orbit.back.current[i] = chip
              }}
              transform={`translate(${x} ${y})`}
              opacity={behind(angle) ? 1 : 0}
            >
              <ChipBody label={label} icon={icon} />
            </g>
          )
        })}
      </g>
      <g {...enter(3, 60)}>
        <Slab z={Z.account} skin={ink}>
          <AccountFace />
        </Slab>
      </g>
      <g {...enter(3, 0)} className={cn(enter(3, 0).className, "motion-reduce:hidden")}>
        <g className="animate-[machine-allow-low_8s_linear_infinite]">
          <Packet tone="allow" />
        </g>
      </g>
      <g {...enter(2, 50)}>
        <Slab z={Z.policy} skin={silver}>
          <PolicyFace />
        </Slab>
      </g>
      <g {...enter(2, 0)} className={cn(enter(2, 0).className, "motion-reduce:hidden")}>
        <g className="animate-[machine-allow-high_8s_linear_infinite]">
          <Packet tone="allow" />
        </g>
        <g className="animate-[machine-deny_8s_linear_infinite]">
          <Packet tone="deny" />
        </g>
      </g>
      <Slab z={Z.agent} skin={ink}>
        <AgentFace />
      </Slab>
      <g {...orbitIn}>
        {CHIPS.map(([label, icon, angle], i) => {
          const [x, y] = orbitPoint(angle)
          return (
            <g
              key={label}
              ref={(chip) => {
                orbit.front.current[i] = chip
              }}
              transform={`translate(${x} ${y})`}
              opacity={behind(angle) ? 0 : 1}
            >
              <ChipBody label={label} icon={icon} />
            </g>
          )
        })}
      </g>
      <Callout
        at={project(0, D, Z.agent)}
        side="left"
        title="Your agents"
        body="Each gets its own key, never yours."
        shown
      />
      <Callout
        at={project(W, 0, Z.policy)}
        side="right"
        reach={150}
        title="Namera"
        body="Checks every operation against your rules."
        shown={stage >= 2}
      />
      <Callout
        at={project(0, D, Z.account)}
        side="left"
        reach={150}
        title="Your smart account"
        body="Enforces them on-chain."
        shown={stage >= 3}
      />
    </svg>
  )
}
