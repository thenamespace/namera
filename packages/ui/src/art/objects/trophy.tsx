import { useMemo } from "react"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { DarkSteel } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, lathe, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Trophy", group: "Moments", rotation: [-0.25, -0.4, 0] }

/** The cup and stem in one profile, bottom up: foot, knotted stem, a deep bowl, a rolled rim, the inside wall. */
const CUP = [
  [0, -0.36],
  [0.14, -0.36],
  [0.15, -0.34],
  [0.06, -0.29],
  [0.045, -0.2],
  [0.07, -0.16],
  [0.045, -0.12],
  [0.05, -0.06],
  [0.12, -0.02],
  [0.2, 0.04],
  [0.26, 0.13],
  [0.29, 0.24],
  [0.3, 0.34],
  [0.32, 0.37],
  [0.3, 0.39],
  [0.28, 0.36],
  [0.26, 0.24],
  [0.2, 0.12],
  [0, 0.08]
] as const

/** A trophy cup: a satin turned bowl on a knotted stem, bright looped handles, a dark plinth with a bright plaque. */
export default function Trophy() {
  const [cup, plinth, plaque] = useMemo(
    () => [
      lathe(CUP),
      new RoundedBoxGeometry(0.46, 0.14, 0.34, 6, 0.025),
      new RoundedBoxGeometry(0.24, 0.06, 0.02, 4, 0.008)
    ],
    []
  )
  return (
    <group position-y={0.04}>
      <mesh geometry={cup}>
        <meshPhysicalMaterial {...SATIN_STEEL} roughness={0.55} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.26, 0.2, 0]} rotation-z={(-side * Math.PI) / 2}>
          <torusGeometry args={[0.12, 0.026, 24, 64, Math.PI]} />
          <meshPhysicalMaterial {...BRIGHT_STEEL} />
        </mesh>
      ))}
      <mesh geometry={plinth} position-y={-0.43}>
        <DarkSteel />
      </mesh>
      <mesh geometry={plaque} position={[0, -0.43, 0.17]}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
    </group>
  )
}
