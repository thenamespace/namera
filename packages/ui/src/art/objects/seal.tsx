import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, circle, extrude, finish, roundedPolygon, strokeOutline } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Seal", group: "Security", rotation: [-0.1, -0.34, 0.02] }

/** A rosette: a disc whose edge rises and falls in `lobes` soft scallops. */
function rosette(radius: number, lobes: number, depth: number) {
  const steps = lobes * 12
  return new THREE.Shape(
    Array.from({ length: steps }, (_, i) => {
      const angle = (i / steps) * Math.PI * 2
      const r = radius - depth * (0.5 - 0.5 * Math.cos(angle * lobes))
      return new THREE.Vector2(Math.cos(angle) * r, Math.sin(angle) * r)
    })
  )
}

/** A ribbon tail hanging from the rosette, its end cut in a swallowtail notch. */
function tail(side: number) {
  const points: Array<readonly [number, number]> = [
    [0.02 * side, 0],
    [0.2 * side, 0],
    [0.3 * side, -0.4],
    [0.22 * side, -0.35],
    [0.15 * side, -0.46],
    [0.06 * side, -0.06]
  ]
  return roundedPolygon(side > 0 ? points : [...points].reverse(), 0.01)
}

/** A seal of approval: a scalloped polished rosette, a brushed medallion inside a polished ring, a raised check,
    and two gunmetal ribbon tails behind. */
export default function Seal() {
  const [rim, medallion, ring, check, tails] = useMemo(() => {
    const band = circle(0.3)
    band.holes = [circle(0.27)]
    const tick = strokeOutline([[-0.12, 0.0], [-0.035, -0.085], [0.13, 0.09]], 0.06)
    return [
      extrude(rosette(0.38, 22, 0.035), 0.08, 0.018, 6),
      extrude(circle(0.3), 0.04, 0.012, 6),
      extrude(band, 0.02, 0.008, 4),
      extrude(roundedPolygon(tick, 0.015), 0.03, 0.014, 6),
      extrude([tail(1), tail(-1)], 0.03, 0.01, 4)
    ]
  }, [])
  return (
    <group position-y={0.1}>
      <mesh geometry={tails} position={[0, -0.14, -0.06]}>
        <meshPhysicalMaterial {...finish.gunmetal} />
      </mesh>
      <mesh geometry={rim}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={medallion} position-z={0.04}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <mesh geometry={ring} position-z={0.065}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={check} position-z={0.075}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
    </group>
  )
}
