import { useMemo } from "react"
import * as THREE from "three"
import { DarkSteel } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Flame", group: "Moments", rotation: [-0.25, -0.5, 0.04] }

/** The outer flame: a full belly, a small lick on the right, the main tongue leaning left at the top. */
function outerFlame() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.48)
  shape.bezierCurveTo(0.3, -0.48, 0.42, -0.24, 0.36, 0.0)
  shape.bezierCurveTo(0.4, 0.1, 0.36, 0.2, 0.28, 0.26)
  shape.quadraticCurveTo(0.24, 0.14, 0.15, 0.12)
  shape.bezierCurveTo(0.2, 0.26, 0.1, 0.4, -0.04, 0.52)
  shape.bezierCurveTo(-0.22, 0.34, -0.4, 0.16, -0.37, -0.08)
  shape.bezierCurveTo(-0.35, -0.32, -0.2, -0.48, 0, -0.48)
  return shape
}

/** The inner flame: a smaller teardrop sitting low in the belly. */
function innerFlame(scale: number) {
  const shape = new THREE.Shape()
  const point = (x: number, y: number) => [x * scale, -0.2 + (y + 0.2) * scale] as const
  shape.moveTo(...point(0, -0.4))
  shape.bezierCurveTo(...point(0.2, -0.4), ...point(0.24, -0.2), ...point(0.14, -0.04))
  shape.bezierCurveTo(...point(0.1, 0.04), ...point(0.04, 0.1), ...point(0.0, 0.16))
  shape.bezierCurveTo(...point(-0.1, 0.06), ...point(-0.22, -0.06), ...point(-0.2, -0.22))
  shape.bezierCurveTo(...point(-0.18, -0.36), ...point(-0.1, -0.4), ...point(0, -0.4))
  return shape
}

/** A sculpted flame: a thick satin outer flame with the inner flame cut through it, a bright inner flame standing
    proud in the opening over a dark back. */
export default function Flame() {
  const [outer, inner, back] = useMemo(() => {
    const body = outerFlame()
    body.holes = [innerFlame(1.12)]
    return [extrude(body, 0.16, 0.05), extrude(innerFlame(0.96), 0.2, 0.04), extrude(innerFlame(1.14), 0.02, 0)]
  }, [])
  return (
    <group>
      <mesh geometry={outer}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      <mesh geometry={inner} position-z={0.05}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh geometry={back} position-z={-0.06}>
        <DarkSteel />
      </mesh>
    </group>
  )
}
