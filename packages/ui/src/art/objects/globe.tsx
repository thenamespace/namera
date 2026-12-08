import { DarkSteel, GlossBlack } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Globe", group: "Build", rotation: [0.1, -0.4, 0] }

const RADIUS = 0.36
const LATITUDES = [-0.6, -0.3, 0, 0.3, 0.6]
const MERIDIANS = [0, 1, 2, 3, 4, 5].map((index) => (index * Math.PI) / 6)

/** A globe: a lacquered black sphere banded with bright latitude and longitude rings, held in a tilted satin
    meridian ring with pins at the poles. */
export default function Globe() {
  return (
    <group rotation-z={-0.4}>
      <mesh>
        <sphereGeometry args={[RADIUS, 128, 64]} />
        <GlossBlack />
      </mesh>
      {LATITUDES.map((sin) => (
        <mesh key={sin} position-y={sin * RADIUS} rotation-x={Math.PI / 2}>
          <torusGeometry args={[Math.sqrt(1 - sin * sin) * RADIUS, 0.011, 16, 128]} />
          <meshPhysicalMaterial {...BRIGHT_STEEL} />
        </mesh>
      ))}
      {MERIDIANS.map((angle) => (
        <mesh key={angle} rotation-y={angle}>
          <torusGeometry args={[RADIUS, 0.011, 16, 128]} />
          <meshPhysicalMaterial {...BRIGHT_STEEL} />
        </mesh>
      ))}
      <mesh rotation-y={Math.PI / 2 + 0.6}>
        <torusGeometry args={[RADIUS + 0.08, 0.026, 32, 160]} />
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position-y={side * (RADIUS + 0.04)}>
          <cylinderGeometry args={[0.022, 0.022, 0.1, 32]} />
          <DarkSteel />
        </mesh>
      ))}
    </group>
  )
}
