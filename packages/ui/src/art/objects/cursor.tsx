import { useMemo } from "react"
import { DarkSteel } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, frameAndFace, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Cursor", group: "Agents", rotation: [-0.3, -0.5, 0.08] }

/** The classic pointer: tip at the top left, a notched tail. */
const OUTLINE = [
  [-0.3, 0.5],
  [-0.3, -0.24],
  [-0.12, -0.08],
  [0.02, -0.46],
  [0.15, -0.41],
  [0.01, -0.04],
  [0.26, -0.04]
] as const

/** A thick pointer arrow: polished rim, recessed brushed face, a dark back plate. */
export default function Cursor() {
  const [frame, face, back] = useMemo(() => {
    const [rim, plate] = frameAndFace(OUTLINE, 0.055, 0.03)
    return [extrude(rim, 0.16, 0.03), extrude(plate, 0.06, 0.012), extrude(plate, 0.02, 0)]
  }, [])
  return (
    <group position-x={0.02}>
      <mesh geometry={frame}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh geometry={face} position-z={0.03}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      <mesh geometry={back} position-z={-0.06}>
        <DarkSteel />
      </mesh>
    </group>
  )
}
