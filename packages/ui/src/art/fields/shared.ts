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

/** A loose hex packing of `columns` × `rows` cells across a 26 × 15 wall facing the camera, each cell jittered. */
export function cells(columns: number, rows: number, jitter: number, seed = 7) {
  const random = seeded(seed)
  const out: Array<{ x: number; y: number; z: number; s: number; r: number }> = []
  const width = 26
  const height = 15
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = ((column + (row % 2) * 0.5) / columns - 0.5) * width
      const y = (row / (rows - 1) - 0.5) * height
      out.push({
        x: x + (random() - 0.5) * jitter,
        y: y + (random() - 0.5) * jitter,
        z: (random() - 0.5) * jitter * 1.5,
        s: 0.85 + random() * 0.3,
        r: random() * Math.PI * 2
      })
    }
  }
  return out
}

/** A sphere with horizontal ribs, turned on a lathe. */
export function ribbedBead(radius: number, ribs: number) {
  const points: Array<THREE.Vector2> = []
  const steps = 160
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const angle = -Math.PI / 2 + t * Math.PI
    const rib = 1 + 0.045 * Math.cos(t * ribs * Math.PI * 2)
    points.push(new THREE.Vector2(Math.cos(angle) * radius * rib, Math.sin(angle) * radius))
  }
  return new THREE.LatheGeometry(points, 64)
}

/** What every field module exports beside its component. */
export interface ArtFieldMeta {
  readonly name: string
  /** Where the camera stands for this field; defaults to straight on from [0, 0.4, 17] with fStop 2.2. */
  readonly camera?: ArtCameraProps
  /** Where the key light falls from; defaults to the top. */
  readonly light?: ArtLight
}
