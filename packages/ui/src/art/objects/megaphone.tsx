import { useMemo } from "react"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { DarkSteel, MatteBlack } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, lathe, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Megaphone", group: "Moments", rotation: [0.1, 0.35, 0.15] }

/** The horn's shell, as a lathe profile: up the outside from the throat, round the lip, back down the inside. */
const HORN = [
  [0, -0.24],
  [0.1, -0.24],
  [0.31, 0.26],
  [0.33, 0.29],
  [0.31, 0.31],
  [0.29, 0.29],
  [0.08, -0.2],
  [0, -0.2]
] as const

/** A megaphone pointing right: a satin flared horn with a bright lip, a dark body, a soft black grip below. */
export default function Megaphone() {
  const [horn, grip] = useMemo(() => [lathe(HORN), new RoundedBoxGeometry(0.08, 0.24, 0.1, 4, 0.03)], [])
  return (
    <group position-x={-0.05} rotation-z={-Math.PI / 2}>
      <mesh geometry={horn}>
        <meshPhysicalMaterial {...SATIN_STEEL} side={2} />
      </mesh>
      <mesh position-y={0.29} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.315, 0.02, 24, 160]} />
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh position-y={-0.33}>
        <cylinderGeometry args={[0.13, 0.13, 0.18, 96]} />
        <DarkSteel />
      </mesh>
      <mesh position-y={-0.43}>
        <cylinderGeometry args={[0.1, 0.13, 0.03, 96]} />
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh geometry={grip} position={[-0.2, -0.32, 0]} rotation-z={Math.PI / 2 + 0.25}>
        <MatteBlack />
      </mesh>
    </group>
  )
}
