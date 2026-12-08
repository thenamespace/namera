import * as THREE from "three"
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import type { ArtLight } from "../studio.tsx"

/** Extrudes outlines `depth` deep, centred on z, with rounded bevels. */
export const extrude = (shapes: THREE.Shape | Array<THREE.Shape>, depth: number, bevel: number, segments = 12) => {
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: segments,
    curveSegments: 64
  })
  geometry.translate(0, 0, -depth / 2)
  return geometry
}

/** A rounded rectangle outline centred on the origin. */
export function roundedRect(width: number, height: number, radius: number) {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

/** Pulls a closed counter-clockwise outline in by `distance` along mitred normals, so frames keep an even width
    round sharp points. Pass the outline's own points (`shape.getPoints()`), which keep its corners; repeated points
    where curves meet are dropped. */
export function inset(points: ReadonlyArray<THREE.Vector2>, distance: number) {
  const ring = points.filter((point, i) => point.distanceTo(points[(i + 1) % points.length]!) > 1e-6)
  const normal = (a: THREE.Vector2, b: THREE.Vector2) => new THREE.Vector2(-(b.y - a.y), b.x - a.x).normalize()
  const moved = ring.map((point, i) => {
    const before = normal(ring.at(i - 1)!, point)
    const after = normal(point, ring[(i + 1) % ring.length]!)
    const mitre = before.clone().add(after).normalize()
    const scale = distance / Math.max(mitre.dot(after), 0.25)
    return point.clone().addScaledVector(mitre, scale)
  })
  // Near a sharp point the offsets of neighbouring points cross over; any that ends up nearer the outline than
  // `distance` belongs to such a loop and is dropped, leaving a clean corner.
  const segment = new THREE.Line3()
  const nearest = new THREE.Vector3()
  const clear = moved.filter((point) => {
    const at = new THREE.Vector3(point.x, point.y, 0)
    return ring.every((start, i) => {
      const end = ring[(i + 1) % ring.length]!
      segment.set(new THREE.Vector3(start.x, start.y, 0), new THREE.Vector3(end.x, end.y, 0))
      return segment.closestPointToPoint(at, true, nearest).distanceTo(at) > Math.abs(distance) * 0.98
    })
  })
  // Tight curves collapse into a knot of near-coincident points that tangle triangulation; thin them out.
  const spaced: Array<THREE.Vector2> = []
  for (const point of clear) {
    const last = spaced.at(-1)
    if (last === undefined || last.distanceTo(point) > Math.abs(distance) * 0.15) spaced.push(point)
  }
  return new THREE.Shape(distance === 0 ? moved : spaced)
}

/** Turns a profile of [radius, z] points around the z axis, so the part faces +z like the rest of an object. */
export function turned(profile: ReadonlyArray<readonly [number, number]>, segments = 128) {
  const geometry = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), segments)
  geometry.rotateX(Math.PI / 2)
  return geometry
}

/** A disc outline with `ridges` shallow rounded flutes round its edge, for a coin's milled band. */
export function milled(radius: number, ridges: number, depth = 0.006) {
  const steps = ridges * 6
  const points = Array.from({ length: steps }, (_, i) => {
    const angle = (i / steps) * Math.PI * 2
    const r = radius - depth * (0.5 - 0.5 * Math.cos(angle * ridges))
    return new THREE.Vector2(Math.cos(angle) * r, Math.sin(angle) * r)
  })
  return new THREE.Shape(points)
}

/** Finishes tuned to the studio light, spread onto a `meshPhysicalMaterial`: a mirror polish for frames and
    edges, a brushed satin for faces that should read as lit, a dark gunmetal and a near-black for recesses. */
export const finish = {
  polished: { color: "#d2d5da", metalness: 1, roughness: 0.16 },
  brushed: { color: "#9a9da2", metalness: 1, roughness: 0.46 },
  gunmetal: { color: "#55585e", metalness: 1, roughness: 0.3 },
  recess: { color: "#0b0b0c", metalness: 0.2, roughness: 0.6 }
} as const

/** `count` evenly spaced points on a circle, starting at the top: [x, y, angle]. */
export function around(count: number, radius: number, offset = 0) {
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.PI / 2 + offset + (i / count) * Math.PI * 2
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, angle] as const
  })
}

/** What every object module exports beside its component. */
export interface ArtObjectMeta {
  readonly name: string
  readonly group: "Security" | "Money" | "Agents" | "Build" | "Moments"
  /** The object's pose for its still, radians; defaults to a three-quarter turn, [0.06, -0.38, 0.02]. */
  readonly rotation?: readonly [number, number, number]
  /** Where the key light falls from; defaults to the left. */
  readonly light?: ArtLight
}

type Point = readonly [number, number]

/** A rounded rectangle outline centred on (`x`, `y`), for holes and parts placed off the origin. */
export function roundedRectAt(x: number, y: number, width: number, height: number, radius: number) {
  const shape = roundedRect(width, height, radius)
  return new THREE.Shape(shape.getPoints(16).map((point) => new THREE.Vector2(point.x + x, point.y + y)))
}

/** A circle outline, as a part or a hole. */
export function circle(radius: number, x = 0, y = 0) {
  const shape = new THREE.Shape()
  shape.absarc(x, y, radius, 0, Math.PI * 2, false)
  return shape
}

/** A closed polygon with every corner rounded by up to `radius`. */
export function roundedPolygon(points: ReadonlyArray<Point>, radius: number) {
  const shape = new THREE.Shape()
  const count = points.length
  points.forEach(([x, y], index) => {
    const [px, py] = points[(index + count - 1) % count]!
    const [nx, ny] = points[(index + 1) % count]!
    const toPrevious = Math.hypot(px - x, py - y)
    const toNext = Math.hypot(nx - x, ny - y)
    const r = Math.min(radius, toPrevious / 2, toNext / 2)
    const ax = x + ((px - x) / toPrevious) * r
    const ay = y + ((py - y) / toPrevious) * r
    const bx = x + ((nx - x) / toNext) * r
    const by = y + ((ny - y) / toNext) * r
    if (index === 0) shape.moveTo(ax, ay)
    else shape.lineTo(ax, ay)
    shape.quadraticCurveTo(x, y, bx, by)
  })
  shape.closePath()
  return shape
}

/** Moves every edge of a polygon inward by `distance` (negative grows it), keeping mitred corners, so a frame and
    its inset face share one outline. */
export function insetPolygon(points: ReadonlyArray<Point>, distance: number): Array<Point> {
  const count = points.length
  const clockwise = THREE.ShapeUtils.isClockWise(points.map(([x, y]) => new THREE.Vector2(x, y)))
  if (clockwise) return insetPolygon([...points].reverse(), distance).reverse()
  return points.map(([x, y], index) => {
    const [px, py] = points[(index + count - 1) % count]!
    const [nx, ny] = points[(index + 1) % count]!
    const inLength = Math.hypot(x - px, y - py)
    const outLength = Math.hypot(nx - x, ny - y)
    // Left normals of a counter-clockwise polygon point inward.
    const n1x = -(y - py) / inLength
    const n1y = (x - px) / inLength
    const n2x = -(ny - y) / outLength
    const n2y = (nx - x) / outLength
    const mx = n1x + n2x
    const my = n1y + n2y
    const scale = distance / Math.max(0.2, mx * n1x + my * n1y)
    return [x + mx * scale, y + my * scale] as const
  })
}

/** A polyline thickened into a closed outline `width` wide, with mitred joints and square ends. */
export function strokeOutline(points: ReadonlyArray<Point>, width: number): Array<Point> {
  const half = width / 2
  const side = (sign: number) =>
    points.map(([x, y], index) => {
      const [px, py] = points[Math.max(0, index - 1)]!
      const [nx, ny] = points[Math.min(points.length - 1, index + 1)]!
      const previous = index === 0 ? [nx - x, ny - y] : [x - px, y - py]
      const next = index === points.length - 1 ? previous : [nx - x, ny - y]
      const l1 = Math.hypot(previous[0]!, previous[1]!)
      const l2 = Math.hypot(next[0]!, next[1]!)
      const n1x = -previous[1]! / l1
      const n1y = previous[0]! / l1
      const mx = n1x - next[1]! / l2
      const my = n1y + next[0]! / l2
      const scale = (half * sign) / Math.max(0.2, mx * n1x + my * n1y)
      return [x + mx * scale, y + my * scale] as const
    })
  const outline = [...side(-1), ...side(1).reverse()]
  return THREE.ShapeUtils.isClockWise(outline.map(([x, y]) => new THREE.Vector2(x, y))) ? outline.reverse() : outline
}

/** A solid of revolution around y from a profile of [radius, height] points. */
export const lathe = (profile: ReadonlyArray<Point>, segments = 128) =>
  new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), segments)

/** The frame and face of a polygon: a rim `rim` wide with the face's hole cut out, and the face itself a hair
    larger than the hole so it seats under the rim. */
export function frameAndFace(points: ReadonlyArray<Point>, rim: number, radius: number) {
  const frame = roundedPolygon(points, radius)
  frame.holes = [roundedPolygon(insetPolygon(points, rim), radius * 0.6)]
  return [frame, roundedPolygon(insetPolygon(points, rim - 0.01), radius * 0.6)] as const
}

/** Bead-blasted steel for the big faces of objects: light and rough enough to hold the softbox as one broad sheen,
    the way Resend's satin metal reads, where polished steel would only mirror the dark studio. */
export const SATIN_STEEL = { color: "#c4c7cc", metalness: 1, roughness: 0.42 } as const

/** Steel for rims and bevels: sharper than satin so edges carry a thin bright line, still rough enough to light. */
export const BRIGHT_STEEL = { color: "#e0e2e6", metalness: 1, roughness: 0.22 } as const

/** Averages normals across shared edges so a many-sided extrusion (a circle, a scalloped rim) shades as one
    smooth wall instead of showing its facets. Only for round outlines: sharp corners would soften too. */
export function smooth(geometry: THREE.BufferGeometry) {
  geometry.deleteAttribute("normal")
  geometry.deleteAttribute("uv")
  const merged = mergeVertices(geometry, 1e-5)
  merged.computeVertexNormals()
  return merged
}
