import type { ReactNode } from "react"
import { PIXEL_ICONS, type PixelIconName } from "./pixel-icons.ts"

/* The isometric scene's space: plates are drawn flat in plate coordinates (W × D) and projected with one matrix, so
   grids, icons and edge labels lie on their plates. */

export const W = 372
export const D = 140
export const T = 8
export const C = Math.cos(Math.PI / 6)
export const S = 0.5
/** Plate heights, top to bottom. */
export const Z = { account: 0, policy: 130, agent: 260 } as const

export const project = (x: number, y: number, z: number): readonly [number, number] => [(x - y) * C, (x + y) * S - z]
export const points = (...corners: ReadonlyArray<readonly [number, number, number]>) =>
  corners.map(([x, y, z]) => project(x, y, z).join(",")).join(" ")

/** The centre of a plate at height z: where the camera looks when it is in focus. */
export const plateCentre = (z: number) => project(W / 2, D / 2, z)
/** The rings' centre: just under the account plate's centre. */
export const ORBIT_CENTRE = [plateCentre(0)[0], plateCentre(0)[1] + 10] as const

/** A camera shot: the drawing-space point at the centre of the frame, and how wide the frame is. */
export type Shot = readonly [x: number, y: number, width: number]

const centreOn = (z: number, width: number): Shot => [plateCentre(z)[0], plateCentre(z)[1], width]

/** One framed shot per stage of the machine's story, each centred on what is in focus. */
export const SHOTS: ReadonlyArray<Shot> = [
  centreOn(Z.agent, 820),
  centreOn(Z.policy, 820),
  centreOn(Z.account, 1000),
  [ORBIT_CENTRE[0], ORBIT_CENTRE[1], 1200],
  [ORBIT_CENTRE[0], ORBIT_CENTRE[1] - 10, 1320],
  [ORBIT_CENTRE[0], ORBIT_CENTRE[1] - 70, 1560]
]

/** The frame's height over its width, matching the drawing's own frame. */
const ASPECT = 760 / 1440

/** A shot as an svg viewBox: the camera moves by rewriting it, so text stays sharp at every zoom. */
export const shotViewBox = ([x, y, width]: Shot, aspect = ASPECT) => {
  const height = width * aspect
  return `${x - width / 2} ${y - height / 2} ${width} ${height}`
}

/**
 * Tighter shots of stages 1 to 5 for small screens, each framing one part close (the pointers are written beside the
 * drawing there, not in it), with the height over width each wants.
 */
export const CLOSE_SHOTS: ReadonlyArray<readonly [shot: Shot, aspect: number]> = [
  [centreOn(Z.agent, 470), 0.56],
  [centreOn(Z.policy, 470), 0.56],
  [centreOn(Z.account, 500), 0.56],
  [[ORBIT_CENTRE[0], ORBIT_CENTRE[1], 820], 0.6],
  [[ORBIT_CENTRE[0], ORBIT_CENTRE[1] - 10, 1220], 0.6]
]

export const mono = "JetBrains Mono Variable, ui-monospace, monospace"
export const sans = "ABC Favorit, sans-serif"

export function OnPlate({ z, children }: { readonly z: number; readonly children: ReactNode }) {
  return <g transform={`matrix(${C} ${S} ${-C} ${S} 0 ${-z})`}>{children}</g>
}

export interface Skin {
  readonly top: string
  readonly right: string
  readonly front: string
  readonly edge: string
}

export const ink: Skin = { top: "#0b0c0e", right: "#060607", front: "#09090b", edge: "#2f3438" }
/** Namera's plate, lit silver. */
export const silver: Skin = { top: "#e2e4ea", right: "#9a9ea9", front: "#bfc3cc", edge: "#ffffff" }

export function Slab(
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
        points={points([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z - t], [x + w, y, z - t])}
        fill={skin.right}
        stroke={skin.edge}
        strokeWidth={0.6}
      />
      <polygon
        points={points([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z - t], [x, y + d, z - t])}
        fill={skin.front}
        stroke={skin.edge}
        strokeWidth={0.6}
      />
      <OnPlate z={z}>
        <rect x={x} y={y} width={w} height={d} fill={skin.top} stroke={skin.edge} strokeWidth={0.7} />
        {children}
      </OnPlate>
    </g>
  )
}

export function Pixels(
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

interface CalloutProps {
  /** The point on the drawing it marks. */
  readonly at: readonly [number, number]
  readonly side: "left" | "right"
  readonly title: string
  readonly body: string
  readonly shown: boolean
  /** How far the leader runs out, in drawing units. */
  readonly reach?: number
  /** Where the text starts, as an x in drawing units; overrides `reach`. */
  readonly textX?: number
  /** Title size in drawing units; the body is set smaller. */
  readonly size?: number
}

/** A pointer: a dot on the part, a hairline out to the side, a title and one quieter line. */
export function Callout({ at: [x, y], body, reach = 48, shown, side, size = 13, textX, title }: CalloutProps) {
  const dir = side === "left" ? -1 : 1
  const end = textX ?? x + dir * reach
  const anchor = side === "left" ? "end" : "start"
  return (
    <g
      className="transition-[opacity,translate] duration-700 ease-(--ease-glide)"
      opacity={shown ? 1 : 0}
      style={{ translate: shown ? "0 0" : `${dir * -10}px 0` }}
    >
      <circle cx={x} cy={y} r={size * 0.17} fill="#f0f0f0" />
      <circle cx={x} cy={y} r={size * 0.4} fill="none" stroke="#f0f0f0" strokeOpacity={0.3} strokeWidth={0.8} />
      <line x1={x + dir * size * 0.55} y1={y} x2={end} y2={y} stroke="#f0f0f0" strokeOpacity={0.3} strokeWidth={0.8} />
      <text
        x={end + dir * size * 0.5}
        y={y - size * 0.1}
        textAnchor={anchor}
        fontFamily={sans}
        fontSize={size}
        fontWeight={500}
        fill="#f0f0f0"
      >
        {title}
      </text>
      <text
        x={end + dir * size * 0.5}
        y={y + size * 0.95}
        textAnchor={anchor}
        fontFamily={sans}
        fontSize={size * 0.7}
        fill="#8b9096"
      >
        {body}
      </text>
    </g>
  )
}
