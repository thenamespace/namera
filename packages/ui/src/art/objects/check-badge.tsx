import { useMemo } from "react"
import * as THREE from "three"
import { GlossBlack } from "../materials.tsx"
import {
  type ArtObjectMeta,
  BRIGHT_STEEL,
  extrude,
  roundedPolygon,
  SATIN_STEEL,
  smooth,
  strokeOutline
} from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Check badge", group: "Moments", rotation: [-0.3, -0.5, 0.04] }

/** A rosette: a circle with twelve soft scallops, `radius` to the middle of their swell. */
function rosette(radius: number) {
  const shape = new THREE.Shape()
  for (let i = 0; i <= 240; i++) {
    const angle = (i / 240) * Math.PI * 2
    const r = radius + 0.032 * Math.cos(angle * 12)
    if (i === 0) shape.moveTo(r, 0)
    else shape.lineTo(Math.cos(angle) * r, Math.sin(angle) * r)
  }
  return shape
}

/** A verified badge: a satin scalloped rim around a lacquered black face, a thick bright check raised on it. */
export default function CheckBadge() {
  const [rim, face, check] = useMemo(() => {
    const outer = rosette(0.46)
    outer.holes = [rosette(0.38)]
    return [
      smooth(extrude(outer, 0.16, 0.035)),
      extrude(rosette(0.385), 0.08, 0.01),
      extrude(roundedPolygon(strokeOutline([[-0.17, 0.01], [-0.05, -0.11], [0.18, 0.13]], 0.1), 0.035), 0.06, 0.025)
    ]
  }, [])
  return (
    <group>
      <mesh geometry={rim}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      <mesh geometry={face} position-z={-0.01}>
        <GlossBlack />
      </mesh>
      <mesh geometry={check} position-z={0.07}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
    </group>
  )
}
