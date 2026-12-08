import { useMemo } from "react"
import { SatinBlack } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, roundedRect, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Toggle", group: "Agents", rotation: [-0.3, -0.5, 0.04] }

/** A switch turned on: a polished pill bezel around a sunken satin black track, a domed brushed knob at the right. */
export default function Toggle() {
  const [bezel, track] = useMemo(() => {
    const outer = roundedRect(1, 0.52, 0.26)
    outer.holes = [roundedRect(0.88, 0.4, 0.2)]
    return [extrude(outer, 0.2, 0.04), extrude(roundedRect(0.9, 0.42, 0.21), 0.1, 0.01)]
  }, [])
  return (
    <group>
      <mesh geometry={bezel}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh geometry={track} position-z={-0.02}>
        <SatinBlack />
      </mesh>
      <group position={[0.24, 0, 0.06]}>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.17, 0.17, 0.12, 96]} />
          <meshPhysicalMaterial {...SATIN_STEEL} />
        </mesh>
        <mesh position-z={0.06} scale-z={0.35}>
          <sphereGeometry args={[0.165, 96, 48]} />
          <meshPhysicalMaterial {...BRIGHT_STEEL} />
        </mesh>
      </group>
    </group>
  )
}
