import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { around, type ArtObjectMeta, circle, extrude, finish, milled, roundedPolygon } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Coin", group: "Money", rotation: [-0.3, -0.42, 0.14] }

const THICKNESS = 0.11

/** A hexagon's corners, flat sides left and right. */
const hexagon = (radius: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const angle = Math.PI / 2 + (i / 6) * Math.PI * 2
    return [Math.cos(angle) * radius, Math.sin(angle) * radius] as const
  })

/** A thick coin: a milled brushed edge, a raised rim on both faces round a brushed field, a ring of beads, and
    an embossed hexagonal mark. */
export default function Coin() {
  const [edge, rim, field, beads, mark, core] = useMemo(() => {
    const ring = circle(0.48)
    ring.holes = [circle(0.405)]
    const frame = roundedPolygon(hexagon(0.2), 0.03)
    frame.holes = [roundedPolygon(hexagon(0.145), 0.02)]
    return [
      extrude(milled(0.485, 150, 0.008), THICKNESS - 0.02, 0.006, 3),
      extrude(ring, 0.02, 0.012, 6),
      extrude(circle(0.41), THICKNESS - 0.03, 0.006, 3),
      mergeGeometries(around(56, 0.37).map(([x, y]) => new THREE.SphereGeometry(0.009, 12, 8).translate(x, y, 0))),
      extrude(frame, 0.02, 0.01, 6),
      extrude(roundedPolygon(hexagon(0.085), 0.015), 0.02, 0.01, 6)
    ]
  }, [])
  return (
    <group>
      <mesh geometry={edge}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      {[1, -1].map((side) => (
        <mesh key={side} geometry={rim} position-z={side * (THICKNESS / 2 - 0.004)}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
      ))}
      <mesh geometry={field}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <group position-z={THICKNESS / 2 - 0.01}>
        <mesh geometry={beads}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
        <mesh geometry={mark}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
        <mesh geometry={core}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
      </group>
    </group>
  )
}
