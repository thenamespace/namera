import { useMemo } from "react"
import { DarkSteel, GlossBlack } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, lathe, roundedPolygon, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Rocket", group: "Moments", rotation: [0.1, -0.4, -0.6] }

const TAIL = -0.3
const NOSE = 0.44

/** The hull: a gentle taper at the tail, an ogive to the nose. */
function hullProfile() {
  const points: Array<readonly [number, number]> = [[0, TAIL]]
  for (let i = 0; i <= 48; i++) {
    const y = TAIL + (i / 48) * (NOSE - TAIL)
    const r = y < 0 ? 0.17 - (y / TAIL) ** 2 * 0.055 : 0.17 * Math.sqrt(Math.max(0, 1 - (y / NOSE) ** 2))
    points.push([r, y])
  }
  return points
}

/** A rocket: a satin hull with a porthole, three bright fins and a dark flared nozzle, launched on a diagonal. */
export default function Rocket() {
  const [hull, fin, nozzle] = useMemo(
    () => [
      lathe(hullProfile()),
      extrude(roundedPolygon([[0.12, -0.02], [0.3, -0.28], [0.3, -0.4], [0.12, -0.27]], 0.025), 0.045, 0.015),
      lathe([[0, -0.4], [0.11, -0.4], [0.12, -0.38], [0.08, -0.3], [0, -0.3]])
    ],
    []
  )
  return (
    <group scale={1.25} position-y={0.04}>
      <mesh geometry={hull}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      {[0, 1, 2].map((index) => (
        <group key={index} rotation-y={0.4 + (index * Math.PI * 2) / 3}>
          <mesh geometry={fin}>
            <meshPhysicalMaterial {...BRIGHT_STEEL} />
          </mesh>
        </group>
      ))}
      <mesh geometry={nozzle}>
        <DarkSteel />
      </mesh>
      <mesh position-y={-0.12} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.168, 0.012, 16, 128]} />
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <group position={[0.06, 0.12, 0.15]} rotation-y={0.4}>
        <mesh>
          <torusGeometry args={[0.06, 0.016, 24, 96]} />
          <meshPhysicalMaterial {...BRIGHT_STEEL} />
        </mesh>
        <mesh scale-z={0.4}>
          <sphereGeometry args={[0.058, 64, 32]} />
          <GlossBlack />
        </mesh>
      </group>
    </group>
  )
}
