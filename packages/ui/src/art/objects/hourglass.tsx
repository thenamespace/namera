import { useMemo } from "react"
import { DarkSteel } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, lathe } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Hourglass", group: "Moments", rotation: [0.16, -0.4, 0] }

const GLASS_HALF = 0.36
const PILLARS = [0, 1, 2].map((index) => (index * Math.PI * 2) / 3 + 0.5)

/** The glass: two bulbs pinched to a narrow neck, closed at both caps. */
function glassProfile() {
  const points: Array<readonly [number, number]> = [[0, -GLASS_HALF]]
  for (let i = 0; i <= 64; i++) {
    const y = -GLASS_HALF + (i / 64) * GLASS_HALF * 2
    const u = Math.abs(y) / GLASS_HALF
    points.push([0.035 + 0.19 * Math.sin(Math.PI * u * 0.82) ** 0.85, y])
  }
  points.push([0, GLASS_HALF])
  return points
}

/** An hourglass: clear glass bulbs between dark caps on three bright pillars, sand piled below and draining
    from above. */
export default function Hourglass() {
  const [glass, lower, upper, cap] = useMemo(
    () => [
      lathe(glassProfile()),
      lathe([[0, -0.345], [0.15, -0.345], [0.12, -0.3], [0.05, -0.24], [0, -0.225]]),
      lathe([[0, 0.03], [0.07, 0.09], [0.15, 0.15], [0.19, 0.2], [0, 0.2]]),
      lathe([[0, -0.04], [0.3, -0.04], [0.33, -0.02], [0.33, 0.02], [0.3, 0.04], [0, 0.04]])
    ],
    []
  )
  return (
    <group>
      <mesh geometry={glass}>
        <meshPhysicalMaterial
          color="#eef0f3"
          metalness={0}
          roughness={0.04}
          transmission={1}
          thickness={0.3}
          ior={1.5}
        />
      </mesh>
      {[lower, upper].map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry}>
          <meshPhysicalMaterial color="#b9b6b0" metalness={0} roughness={0.85} />
        </mesh>
      ))}
      <mesh position-y={-0.12}>
        <cylinderGeometry args={[0.006, 0.006, 0.2, 12]} />
        <meshPhysicalMaterial color="#b9b6b0" metalness={0} roughness={0.85} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} geometry={cap} position-y={side * (GLASS_HALF + 0.04)}>
          <DarkSteel />
        </mesh>
      ))}
      {PILLARS.map((angle) => (
        <mesh key={angle} position={[Math.cos(angle) * 0.27, 0, Math.sin(angle) * 0.27]}>
          <cylinderGeometry args={[0.018, 0.018, GLASS_HALF * 2, 32]} />
          <meshPhysicalMaterial {...BRIGHT_STEEL} />
        </mesh>
      ))}
    </group>
  )
}
