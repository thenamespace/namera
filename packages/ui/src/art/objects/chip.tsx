import { useMemo } from "react"
import { DarkSteel, SatinBlack } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, roundedRect, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Chip", group: "Agents", rotation: [-0.3, -0.5, 0.04] }

const PINS = [-0.24, -0.12, 0, 0.12, 0.24]

/** A processor: a satin black package with a polished lid framing a brushed die, five bevelled pins per side. */
export default function Chip() {
  const [body, lid, die, pin] = useMemo(() => {
    const rim = roundedRect(0.56, 0.56, 0.08)
    rim.holes = [roundedRect(0.4, 0.4, 0.05)]
    return [
      extrude(roundedRect(0.72, 0.72, 0.1), 0.12, 0.03),
      extrude(rim, 0.05, 0.015),
      extrude(roundedRect(0.42, 0.42, 0.06), 0.03, 0.012),
      extrude(roundedRect(0.07, 0.16, 0.025), 0.04, 0.012)
    ]
  }, [])
  return (
    <group>
      <mesh geometry={body}>
        <SatinBlack />
      </mesh>
      <mesh geometry={lid} position-z={0.1}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh geometry={die} position-z={0.09}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      {[0, 1, 2, 3].map((side) => (
        <group key={side} rotation-z={(side * Math.PI) / 2}>
          {PINS.map((x) => (
            <mesh key={x} geometry={pin} position={[x, 0.42, -0.02]}>
              <meshPhysicalMaterial {...BRIGHT_STEEL} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position-z={-0.08}>
        <planeGeometry args={[0.6, 0.6]} />
        <DarkSteel />
      </mesh>
    </group>
  )
}
