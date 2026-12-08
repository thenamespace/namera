import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Spark", group: "Agents", rotation: [-0.3, -0.5, 0.04] }

/** A four-point star whose sides curve in toward the centre; `pinch` is how close the curves pass to it. */
function star(size: number, pinch: number) {
  const tips = [[size, 0], [0, size], [-size, 0], [0, -size]] as const
  const shape = new THREE.Shape()
  shape.moveTo(size, 0)
  tips.forEach(([x, y], index) => {
    const [nx, ny] = tips[(index + 1) % 4]!
    shape.quadraticCurveTo(pinch * Math.sign(x + nx), pinch * Math.sign(y + ny), nx, ny)
  })
  return shape
}

/** A spark: a thick polished four-point star with a brushed star raised on its face, and a small one beside it. */
export default function Spark() {
  const [big, face, small] = useMemo(
    () => [
      extrude(star(0.42, 0.07), 0.12, 0.05),
      extrude(star(0.3, 0.05), 0.06, 0.02),
      extrude(star(0.15, 0.025), 0.08, 0.025)
    ],
    []
  )
  return (
    <group position={[-0.05, -0.04, 0]}>
      <mesh geometry={big}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh geometry={face} position-z={0.08}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      <mesh geometry={small} position={[0.36, 0.36, 0.05]}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
    </group>
  )
}
