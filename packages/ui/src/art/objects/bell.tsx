import { useMemo } from "react"
import { DarkSteel } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, lathe, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Bell", group: "Moments", rotation: [0.2, -0.4, 0.22] }

/** A bell's shell, as a lathe profile: down the inside wall from the crown, round the lip, up the outside. */
const SHELL = [
  [0, 0.27],
  [0.1, 0.26],
  [0.16, 0.21],
  [0.19, 0.1],
  [0.21, -0.02],
  [0.26, -0.16],
  [0.32, -0.24],
  [0.35, -0.27],
  [0.38, -0.26],
  [0.37, -0.22],
  [0.3, -0.15],
  [0.255, -0.02],
  [0.235, 0.12],
  [0.2, 0.25],
  [0.12, 0.32],
  [0, 0.335]
] as const

/** A bell: a satin shell with a bright rolled lip, a dark clapper beneath and a bright hanging loop on top. */
export default function Bell() {
  const shell = useMemo(() => lathe(SHELL), [])
  return (
    <group position-y={0.02}>
      <mesh geometry={shell}>
        <meshPhysicalMaterial {...SATIN_STEEL} side={2} />
      </mesh>
      <mesh position-y={-0.245} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.35, 0.022, 24, 160]} />
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh position-y={-0.32}>
        <sphereGeometry args={[0.075, 64, 32]} />
        <DarkSteel />
      </mesh>
      <mesh position-y={0.4}>
        <torusGeometry args={[0.07, 0.022, 24, 64]} />
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
    </group>
  )
}
