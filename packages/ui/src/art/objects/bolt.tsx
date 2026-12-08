import { useMemo } from "react"
import { DarkSteel } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, frameAndFace, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Bolt", group: "Agents", rotation: [-0.3, -0.5, 0.04] }

const OUTLINE = [[0.14, 0.52], [-0.3, -0.04], [-0.03, -0.04], [-0.14, -0.52], [0.3, 0.08], [0.03, 0.08]] as const

/** A lightning bolt: a thick polished rim around a recessed brushed face, both cut from one outline. */
export default function Bolt() {
  const [frame, face, back] = useMemo(() => {
    const [rim, plate] = frameAndFace(OUTLINE, 0.06, 0.035)
    return [extrude(rim, 0.16, 0.03), extrude(plate, 0.06, 0.012), extrude(plate, 0.02, 0)]
  }, [])
  return (
    <group>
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
