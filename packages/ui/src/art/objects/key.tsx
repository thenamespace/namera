import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, circle, extrude, finish, roundedRect } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Key", group: "Security", rotation: [-0.12, -0.3, 0] }

/** The bit: a blade with three teeth of different depths cut along its lower edge, ending in a bevelled tip. */
function blade() {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0.05)
  shape.lineTo(0.5, 0.05)
  shape.lineTo(0.56, 0)
  shape.lineTo(0.5, -0.05)
  shape.lineTo(0.47, -0.05)
  shape.lineTo(0.45, -0.13)
  shape.lineTo(0.4, -0.13)
  shape.lineTo(0.38, -0.08)
  shape.lineTo(0.34, -0.08)
  shape.lineTo(0.32, -0.15)
  shape.lineTo(0.26, -0.15)
  shape.lineTo(0.24, -0.05)
  shape.lineTo(0, -0.05)
  return shape
}

/** A classic key laid on the diagonal: a round bow with a polished raised rim, a collar, and a toothed
    blade with a groove milled along it. */
export default function Key() {
  const [bow, ring, collar, bit, groove] = useMemo(() => {
    const plate = circle(0.2)
    plate.holes = [circle(0.075)]
    const band = circle(0.2)
    band.holes = [circle(0.15)]
    return [
      extrude(plate, 0.07, 0.02, 6),
      extrude(band, 0.03, 0.01, 6),
      extrude(roundedRect(0.06, 0.16, 0.02), 0.1, 0.015, 6),
      extrude(blade(), 0.06, 0.012, 4),
      extrude(roundedRect(0.4, 0.02, 0.008), 0.02, 0.004, 3)
    ]
  }, [])
  return (
    <group rotation-z={Math.PI / 5} position={[0.1, -0.03, 0]} scale={1.22}>
      <group position-x={-0.36}>
        <mesh geometry={bow}>
          <meshPhysicalMaterial {...finish.brushed} />
        </mesh>
        <mesh geometry={ring} position-z={0.05}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
      </group>
      <mesh geometry={collar} position-x={-0.14}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={bit} position-x={-0.12}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={groove} position={[0.16, 0.01, 0.03]}>
        <meshPhysicalMaterial {...finish.gunmetal} />
      </mesh>
    </group>
  )
}
