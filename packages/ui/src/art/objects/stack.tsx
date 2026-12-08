import { useMemo } from "react"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, roundedRect, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Stack", group: "Build", rotation: [0.48, -0.7, 0], light: "top" }

/** Three stacked plates seen from above: two dark ones below, a satin top plate with a bright rim and a sunk face. */
export default function Stack() {
  const [plate, rim, face] = useMemo(() => {
    const frame = roundedRect(0.78, 0.78, 0.18)
    frame.holes = [roundedRect(0.62, 0.62, 0.12)]
    return [
      extrude(roundedRect(0.78, 0.78, 0.18), 0.08, 0.03),
      extrude(frame, 0.1, 0.03),
      extrude(roundedRect(0.64, 0.64, 0.13), 0.06, 0.01)
    ]
  }, [])
  return (
    <group rotation-x={-Math.PI / 2} position-y={-0.08}>
      <mesh geometry={plate} position-z={-0.26}>
        <meshPhysicalMaterial {...SATIN_STEEL} color="#5d6066" />
      </mesh>
      <mesh geometry={plate} position-z={0}>
        <meshPhysicalMaterial {...SATIN_STEEL} color="#8f9298" />
      </mesh>
      <group position-z={0.26}>
        <mesh geometry={rim}>
          <meshPhysicalMaterial {...BRIGHT_STEEL} />
        </mesh>
        <mesh geometry={face} position-z={-0.01}>
          <meshPhysicalMaterial {...SATIN_STEEL} />
        </mesh>
      </group>
    </group>
  )
}
