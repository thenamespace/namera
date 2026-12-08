import * as THREE from "three"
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

/** What every object module exports beside its component. */
export interface ArtObjectMeta {
  readonly name: string
  readonly group: "Security" | "Money" | "Agents" | "Build" | "Moments"
  /** The object's pose for its still, radians; defaults to a three-quarter turn, [0.06, -0.38, 0.02]. */
  readonly rotation?: readonly [number, number, number]
  /** Where the key light falls from; defaults to the left. */
  readonly light?: ArtLight
}
