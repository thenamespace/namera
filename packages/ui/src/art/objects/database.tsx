import { useMemo } from "react"
import { DarkSteel } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, lathe, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Database", group: "Build", rotation: [0.42, -0.4, 0], light: "top" }

const HEIGHT = 0.22
const RADIUS = 0.4

/** One disc's profile: straight sides with rounded edges top and bottom, `HEIGHT` tall. */
function disc() {
  const edge = 0.04
  const points: Array<readonly [number, number]> = [[0, -HEIGHT / 2]]
  for (let i = 0; i <= 8; i++) {
    const angle = -Math.PI / 2 + (i / 8) * (Math.PI / 2)
    points.push([RADIUS - edge + Math.cos(angle) * edge, -HEIGHT / 2 + edge + Math.sin(angle) * edge])
  }
  for (let i = 0; i <= 8; i++) {
    const angle = (i / 8) * (Math.PI / 2)
    points.push([RADIUS - edge + Math.cos(angle) * edge, HEIGHT / 2 - edge + Math.sin(angle) * edge])
  }
  points.push([0, HEIGHT / 2])
  return lathe(points)
}

/** A database: three satin discs stacked over dark spacers, each with a bright status light on its front. */
export default function Database() {
  const geometry = useMemo(() => disc(), [])
  return (
    <group position-y={-0.04}>
      {[-1, 0, 1].map((level) => (
        <group key={level} position-y={level * (HEIGHT + 0.05)}>
          <mesh geometry={geometry}>
            <meshPhysicalMaterial {...SATIN_STEEL} />
          </mesh>
          <mesh position={[0.06, 0, RADIUS - 0.005]} scale-z={0.5}>
            <sphereGeometry args={[0.028, 48, 24]} />
            <meshPhysicalMaterial {...BRIGHT_STEEL} />
          </mesh>
        </group>
      ))}
      {[-0.5, 0.5].map((level) => (
        <mesh key={level} position-y={level * (HEIGHT + 0.05)}>
          <cylinderGeometry args={[RADIUS - 0.03, RADIUS - 0.03, 0.06, 128]} />
          <DarkSteel />
        </mesh>
      ))}
    </group>
  )
}
