import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, circle, extrude, finish, roundedPolygon, strokeOutline } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Scan frame", group: "Security", rotation: [-0.12, -0.36, 0] }

/** A scan frame: four heavy brushed corner brackets squaring up on a polished bead seated in a brushed cup. */
export default function ScanFrame() {
  const [bracket, cup, lip] = useMemo(() => {
    const corner = strokeOutline([[-0.46, 0.17], [-0.46, 0.46], [-0.17, 0.46]], 0.085)
    const band = circle(0.18)
    band.holes = [circle(0.15)]
    return [
      extrude(roundedPolygon(corner, 0.03), 0.09, 0.025, 8),
      extrude(circle(0.18), 0.04, 0.012, 6),
      extrude(band, 0.03, 0.01, 6)
    ]
  }, [])
  return (
    <group>
      {[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => (
        <mesh key={`${x}${y}`} geometry={bracket} scale={[-x!, y!, 1]}>
          <meshPhysicalMaterial {...finish.brushed} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh geometry={cup}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <mesh geometry={lip} position-z={0.02}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh position-z={0.04}>
        <sphereGeometry args={[0.12, 64, 48]} />
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
    </group>
  )
}
