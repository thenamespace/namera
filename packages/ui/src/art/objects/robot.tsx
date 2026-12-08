import { useMemo } from "react"
import { DarkSteel, SatinBlack } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, roundedRect, roundedRectAt, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Robot", group: "Agents", rotation: [-0.3, -0.5, 0.04] }

/** A friendly agent head: a thick polished shell framing a recessed glossy visor with two pill eyes, ear discs on
    the sides and an antenna on top. */
export default function Robot() {
  const [shell, visor, eye] = useMemo(() => {
    const outer = roundedRect(0.9, 0.7, 0.24)
    outer.holes = [roundedRectAt(0, -0.02, 0.7, 0.4, 0.17)]
    return [
      extrude(outer, 0.34, 0.06),
      extrude(roundedRectAt(0, -0.02, 0.72, 0.42, 0.18), 0.2, 0.02),
      extrude(roundedRect(0.08, 0.15, 0.04), 0.04, 0.02)
    ]
  }, [])
  return (
    <group position-y={-0.12}>
      <mesh geometry={shell}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh geometry={visor} position-z={0.02}>
        <SatinBlack />
      </mesh>
      {[-0.15, 0.15].map((x) => (
        <mesh key={x} geometry={eye} position={[x, 0, 0.13]}>
          <meshPhysicalMaterial {...SATIN_STEEL} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * 0.47}>
          <mesh rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.13, 0.13, 0.08, 64]} />
            <DarkSteel />
          </mesh>
          <mesh rotation-z={Math.PI / 2} position-x={side * 0.05}>
            <cylinderGeometry args={[0.08, 0.1, 0.04, 64]} />
            <meshPhysicalMaterial {...SATIN_STEEL} />
          </mesh>
        </group>
      ))}
      <mesh position-y={0.47}>
        <cylinderGeometry args={[0.025, 0.035, 0.2, 32]} />
        <DarkSteel />
      </mesh>
      <mesh position-y={0.6}>
        <sphereGeometry args={[0.065, 64, 32]} />
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
    </group>
  )
}
