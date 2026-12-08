import { useMemo } from "react"
import * as THREE from "three"
import { DarkSteel, GlossBlack } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, lathe, roundedPolygon, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Target", group: "Moments", rotation: [-0.2, -0.5, 0] }

const RINGS = [0.48, 0.38, 0.28, 0.18] as const

/** A disc with a rounded edge, `height` thick, as a lathe profile around y. */
function disc(radius: number, height: number) {
  const edge = 0.02
  return lathe([
    [0, 0],
    [radius - edge, 0],
    [radius, edge],
    [radius, height - edge],
    [radius - edge, height],
    [0, height]
  ])
}

/** A target: stepped concentric rings alternating satin and lacquered black, rising to a bright bullseye, a dart
    struck in the centre. */
export default function Target() {
  const [discs, shaft, fin] = useMemo(() => {
    const line = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0.46))
    return [
      RINGS.map((radius, index) => disc(radius, 0.08 + index * 0.035)),
      new THREE.TubeGeometry(line, 1, 0.016, 24),
      extrude(roundedPolygon([[0, 0.34], [0.07, 0.42], [0.07, 0.48], [0, 0.44]], 0.01), 0.008, 0.004)
    ]
  }, [])
  return (
    <group position-z={-0.1}>
      <group rotation-x={Math.PI / 2}>
        {discs.map((geometry, index) => (
          <mesh key={geometry.uuid} geometry={geometry}>
            {index % 2 === 0 ? <meshPhysicalMaterial {...SATIN_STEEL} side={2} /> : <GlossBlack />}
          </mesh>
        ))}
        <mesh position-y={0.185} scale-y={0.5}>
          <sphereGeometry args={[0.08, 64, 32]} />
          <meshPhysicalMaterial {...BRIGHT_STEEL} />
        </mesh>
      </group>
      <group position-z={0.2} rotation={[0.35, 0.45, 0]}>
        <mesh geometry={shaft}>
          <DarkSteel />
        </mesh>
        <mesh position-z={-0.03} rotation-x={-Math.PI / 2}>
          <coneGeometry args={[0.016, 0.06, 24]} />
          <meshPhysicalMaterial {...BRIGHT_STEEL} />
        </mesh>
        {[0, 1, 2].map((index) => (
          <group key={index} rotation-z={(index * Math.PI * 2) / 3}>
            <mesh geometry={fin} rotation-x={Math.PI / 2}>
              <meshPhysicalMaterial {...BRIGHT_STEEL} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
