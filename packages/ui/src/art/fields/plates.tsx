import { useMemo } from "react"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, floor, roundedCylinder, seeded } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Plate stacks",
  camera: { position: [-3, 8, 14], target: [0, 1.2, -2], fov: 30, fStop: 0.3 },
  light: "right"
}

/** Stacks of thick rounded plates, each column a different height, each plate a little off centre. */
export default function PlateField() {
  const geometry = useMemo(() => {
    const random = seeded(191)
    const parts = floor(11, 7, 3.2, 0.8, 191).flatMap(({ row, t, x, z }) => {
      const count = 1 + Math.floor(t * t * 14)
      return Array.from({ length: count }, (_, i) => {
        const plate = roundedCylinder(1.25, 0.24, 0.1, 72)
        plate.rotateX((random() - 0.5) * 0.04)
        plate.translate(x + (row % 2) * 1.6 + (random() - 0.5) * 0.14, 0.12 + i * 0.25, z - 4 + (random() - 0.5) * 0.14)
        return plate
      })
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <meshPhysicalMaterial color="#141416" roughness={0.3} clearcoat={0.8} clearcoatRoughness={0.18} />
      </mesh>
    </>
  )
}
