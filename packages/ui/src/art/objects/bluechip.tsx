import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, extrude, finish, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "bluechip", group: "Money", rotation: [0.08, -0.34, 0.02] }

type Point = readonly [number, number]

const RADIUS = 0.5
/** bluechip's mark in its 64-unit box: a disc (radius 30) cut through by a rising chart line 7 wide. */
const LINE: ReadonlyArray<Point> = [[-2, 48], [22, 32], [32, 40], [66, 12]].map(([x, y]) => [
  ((x! - 32) / 30) * RADIUS,
  ((32 - y!) / 30) * RADIUS
])
const HALF_WIDTH = (3.5 / 30) * RADIUS

/** The chart line moved `distance` along its left normal (up, as it runs left to right), with mitred joints. */
function offsetLine(distance: number): Array<Point> {
  const normal = (a: Point, b: Point): Point => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length]
  }
  return LINE.map((point, i) => {
    const before = i > 0 ? normal(LINE[i - 1]!, point) : normal(point, LINE[i + 1]!)
    const after = i < LINE.length - 1 ? normal(point, LINE[i + 1]!) : before
    const mx = before[0] + after[0]
    const my = before[1] + after[1]
    const scale = distance / (mx * before[0] + my * before[1])
    return [point[0] + mx * scale, point[1] + my * scale]
  })
}

/** Where the segment a→b first crosses the disc's edge, as a fraction along it. */
function crossing(a: Point, b: Point) {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const qa = dx * dx + dy * dy
  const qb = 2 * (a[0] * dx + a[1] * dy)
  const qc = a[0] * a[0] + a[1] * a[1] - RADIUS * RADIUS
  const root = Math.sqrt(qb * qb - 4 * qa * qc)
  return [(-qb - root) / (2 * qa), (-qb + root) / (2 * qa)] as const
}

/** The line's run inside the disc: where it enters, the joints between, and where it leaves. */
function clip(line: ReadonlyArray<Point>): Array<Point> {
  const at = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  const first = line[0]!
  const second = line[1]!
  const last = line.at(-1)!
  const beforeLast = line.at(-2)!
  return [
    at(first, second, crossing(first, second)[0]),
    ...line.slice(1, -1),
    at(beforeLast, last, crossing(beforeLast, last)[1])
  ]
}

/** One side of the disc: the line's edge across, closed by the arc round the top (`up`) or the bottom. */
function piece(up: boolean) {
  const edge = clip(offsetLine(up ? HALF_WIDTH : -HALF_WIDTH))
  const start = Math.atan2(edge.at(-1)![1], edge.at(-1)![0])
  let end = Math.atan2(edge[0]![1], edge[0]![0])
  if (up && end < start) end += Math.PI * 2
  if (!up && end > start) end -= Math.PI * 2
  const arc = Array.from({ length: 96 }, (_, i) => {
    const angle = start + ((end - start) * (i + 1)) / 97
    return new THREE.Vector2(Math.cos(angle) * RADIUS, Math.sin(angle) * RADIUS)
  })
  return new THREE.Shape([...edge.map(([x, y]) => new THREE.Vector2(x, y)), ...arc])
}

/** bluechip's mark as a thick disc split in two by its rising chart line, in greyscale like the rest of the art:
    satin steel above the line, gunmetal below. `lift` raises the upper half clear of the lower along the line. */
export default function Bluechip({ lift = 0 }: { readonly lift?: number }) {
  const [top, bottom] = useMemo(() => [extrude(piece(true), 0.16, 0.02, 8), extrude(piece(false), 0.16, 0.02, 8)], [])
  return (
    <group>
      <mesh geometry={top} position={[lift * 0.35, lift, 0]} rotation-z={lift * 0.6}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      <mesh geometry={bottom}>
        <meshPhysicalMaterial {...finish.gunmetal} />
      </mesh>
    </group>
  )
}
