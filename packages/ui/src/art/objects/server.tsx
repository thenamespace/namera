import { useMemo } from "react"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { DarkSteel, MatteBlack } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, circle, extrude, roundedRect, roundedRectAt, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Server", group: "Build", rotation: [0.3, -0.36, 0], light: "top" }

const UNIT = 0.26

/** A rack of three server units: dark chassis, each with a satin front panel cut with vent slots and a light. */
export default function Server() {
  const [chassis, panel, handle] = useMemo(() => {
    const front = roundedRect(0.9, UNIT - 0.05, 0.04)
    front.holes = [
      ...Array.from({ length: 7 }, (_, index) => roundedRectAt(-0.08 + index * 0.055, 0, 0.025, 0.12, 0.0125)),
      circle(0.028, -0.32, 0)
    ]
    return [
      new RoundedBoxGeometry(0.94, UNIT - 0.02, 0.4, 6, 0.03),
      extrude(front, 0.03, 0.01),
      extrude(roundedRect(0.04, UNIT - 0.09, 0.02), 0.04, 0.012)
    ]
  }, [])
  return (
    <group>
      {[-1, 0, 1].map((level) => (
        <group key={level} position-y={level * UNIT}>
          <mesh geometry={chassis}>
            <DarkSteel />
          </mesh>
          <mesh geometry={panel} position-z={0.21}>
            <meshPhysicalMaterial {...SATIN_STEEL} />
          </mesh>
          <mesh position-z={0.19}>
            <planeGeometry args={[0.86, UNIT - 0.06]} />
            <MatteBlack />
          </mesh>
          <mesh position={[-0.32, 0, 0.2]} scale-z={0.5}>
            <sphereGeometry args={[0.024, 48, 24]} />
            <meshPhysicalMaterial {...BRIGHT_STEEL} />
          </mesh>
          {[-0.41, 0.41].map((x) => (
            <mesh key={x} geometry={handle} position={[x, 0, 0.24]}>
              <meshPhysicalMaterial {...BRIGHT_STEEL} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}
