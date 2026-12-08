import { useMemo } from "react"
import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { MatteBlack } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, lathe, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Plug", group: "Build", rotation: [0.1, -0.5, -0.35] }

/** The plug body's profile, top down (the lathe wants it bottom up, so it is reversed there): a rounded shoulder, a waist ringed with grip grooves, a taper into the cable boot. */
const BODY = [
  [0, 0.2],
  [0.2, 0.2],
  [0.24, 0.18],
  [0.25, 0.14],
  ...Array.from({ length: 5 }, (_, index) => {
    const y = 0.08 - index * 0.06
    return [
      [0.25, y + 0.02],
      [0.235, y],
      [0.25, y - 0.02]
    ] as const
  }).flat(),
  [0.25, -0.24],
  [0.2, -0.3],
  [0.08, -0.34],
  [0.06, -0.42],
  [0, -0.42]
] as const

/** A power plug: a satin turned body with grip grooves, two bright prongs, a soft black cable curling away. */
export default function Plug() {
  const [body, prong, cable] = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.38, 0),
      new THREE.Vector3(0, -0.5, 0),
      new THREE.Vector3(0.06, -0.62, 0.05),
      new THREE.Vector3(0.22, -0.68, 0.1)
    ])
    return [
      lathe([...BODY].reverse()),
      new RoundedBoxGeometry(0.06, 0.2, 0.025, 4, 0.01),
      new THREE.TubeGeometry(curve, 64, 0.045, 32)
    ]
  }, [])
  return (
    <group position-y={0.08}>
      <mesh geometry={body}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      {[-0.09, 0.09].map((x) => (
        <mesh key={x} geometry={prong} position={[x, 0.29, 0]}>
          <meshPhysicalMaterial {...BRIGHT_STEEL} />
        </mesh>
      ))}
      <mesh geometry={cable}>
        <MatteBlack />
      </mesh>
    </group>
  )
}
