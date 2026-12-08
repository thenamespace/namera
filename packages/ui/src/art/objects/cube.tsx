import { useMemo } from "react"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { DarkSteel } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, roundedRect, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Cube", group: "Build", rotation: [0.45, -0.3, -0.3] }

const SIZE = 0.6

/** Where each face plate sits: its position and the rotation that turns +z to face outward. */
const FACES = [
  { position: [0, 0, 1], rotation: [0, 0, 0] },
  { position: [0, 0, -1], rotation: [0, Math.PI, 0] },
  { position: [1, 0, 0], rotation: [0, Math.PI / 2, 0] },
  { position: [-1, 0, 0], rotation: [0, -Math.PI / 2, 0] },
  { position: [0, 1, 0], rotation: [-Math.PI / 2, 0, 0] },
  { position: [0, -1, 0], rotation: [Math.PI / 2, 0, 0] }
] as const

/** A bevelled cube: a dark rounded core with a satin plate sunk into each face, a bright rim around each plate. */
export default function Cube() {
  const [core, rim, plate] = useMemo(() => {
    const frame = roundedRect(SIZE * 0.86, SIZE * 0.86, 0.07)
    frame.holes = [roundedRect(SIZE * 0.68, SIZE * 0.68, 0.05)]
    return [
      new RoundedBoxGeometry(SIZE, SIZE, SIZE, 8, 0.06),
      extrude(frame, 0.03, 0.012),
      extrude(roundedRect(SIZE * 0.7, SIZE * 0.7, 0.055), 0.02, 0.01)
    ]
  }, [])
  return (
    <group>
      <mesh geometry={core}>
        <DarkSteel />
      </mesh>
      {FACES.map(({ position, rotation }) => (
        <group
          key={position.join()}
          position={position.map((axis) => axis * SIZE * 0.5) as [number, number, number]}
          rotation={rotation}
        >
          <mesh geometry={rim} position-z={0.005}>
            <meshPhysicalMaterial {...BRIGHT_STEEL} />
          </mesh>
          <mesh geometry={plate} position-z={-0.002}>
            <meshPhysicalMaterial {...SATIN_STEEL} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
