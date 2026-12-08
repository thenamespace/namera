import * as THREE from "three"
import type { ArtCameraProps, ArtLight } from "../studio.tsx"

/** A seeded random source, so a field renders the same every time. */
export function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

/** A sphere with horizontal ribs, turned on a lathe: wide rounded bands split by narrow grooves `depth` deep. */
export function ribbedBead(radius: number, ribs: number, depth = 0.05) {
  const points: Array<THREE.Vector2> = []
  const steps = 180
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const angle = -Math.PI / 2 + t * Math.PI
    const rib = 1 - depth * Math.abs(Math.cos(t * ribs * Math.PI)) ** 8
    points.push(new THREE.Vector2(Math.cos(angle) * radius * rib, Math.sin(angle) * radius))
  }
  return new THREE.LatheGeometry(points, 56)
}

/** A jittered grid on the floor: `columns` × `rows` cells `spacing` apart, centred on the origin, in x and z. */
export function floor(columns: number, rows: number, spacing: number, jitter = 0, seed = 7) {
  const random = seeded(seed)
  const out: Array<{ x: number; z: number; s: number; r: number; t: number; column: number; row: number }> = []
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      out.push({
        x: (column - (columns - 1) / 2) * spacing + (random() - 0.5) * jitter,
        z: (row - (rows - 1) / 2) * spacing + (random() - 0.5) * jitter,
        s: 0.85 + random() * 0.3,
        r: random() * Math.PI * 2,
        t: random(),
        column,
        row
      })
    }
  }
  return out
}

/**
 * Drops balls of random radius one by one onto a `width` × `depth` patch of floor until `count` have landed; each
 * comes to rest on the floor or on the highest ball beneath it, and a ball that would cut into another is thrown
 * away. A crude heap, but it reads as a pile poured into place.
 */
export function pile(count: number, width: number, depth: number, radius: readonly [number, number], seed = 5) {
  const random = seeded(seed)
  const balls: Array<{ x: number; y: number; z: number; radius: number }> = []
  for (let attempt = 0; attempt < count * 6 && balls.length < count; attempt++) {
    const r = radius[0] + random() * (radius[1] - radius[0])
    const x = (random() - 0.5) * width
    const z = (random() - 0.5) * depth
    let y = r
    for (const ball of balls) {
      const reach = ball.radius + r
      const distance = Math.hypot(ball.x - x, ball.z - z)
      if (distance < reach) y = Math.max(y, ball.y + Math.sqrt(reach * reach - distance * distance))
    }
    const clear = balls.every((ball) => Math.hypot(ball.x - x, ball.y - y, ball.z - z) > (ball.radius + r) * 0.98)
    if (clear) balls.push({ x, y, z, radius: r })
  }
  return balls
}

/** A cylinder standing on y with rounded edges, turned on a lathe: coins, plates, pegs and pillars. */
export function roundedCylinder(radius: number, height: number, bevel: number, segments = 64) {
  const b = Math.min(bevel, radius, height / 2)
  const points: Array<THREE.Vector2> = [new THREE.Vector2(0, -height / 2)]
  const arc = (cx: number, cy: number, from: number) => {
    for (let i = 0; i <= 8; i++) {
      const angle = from + (i / 8) * (Math.PI / 2)
      points.push(new THREE.Vector2(cx + Math.cos(angle) * b, cy + Math.sin(angle) * b))
    }
  }
  arc(radius - b, -height / 2 + b, -Math.PI / 2)
  arc(radius - b, height / 2 - b, 0)
  points.push(new THREE.Vector2(0, height / 2))
  return new THREE.LatheGeometry(points, segments)
}

/** A rounded rectangle outline in the xy plane, for extrusions. */
export function roundedRectShape(width: number, height: number, radius: number) {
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

/** What every field module exports beside its component. */
export interface ArtFieldMeta {
  readonly name: string
  /** Where the camera stands for this field; defaults to straight on from [0, 0.4, 17] with fStop 2.2. */
  readonly camera?: ArtCameraProps
  /** Where the key light falls from; defaults to the top. */
  readonly light?: ArtLight
}
