import { useMemo } from "react"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, roundedCylinder, seeded } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Discs",
  camera: { position: [0, 15, 8], target: [0, 0, -1], fov: 34, fStop: 0.4 },
  light: "left"
}

/** Wide thin discs dropped in overlapping layers, each tipped a little, like plates spilled across a table. */
export default function DiscField() {
  const geometry = useMemo(() => {
    const random = seeded(41)
    const parts = Array.from({ length: 64 }, (_, i) => {
      const radius = 1.8 + random() * 1.2
      const disc = roundedCylinder(radius, 0.14, 0.06, 96)
      disc.rotateX((random() - 0.5) * 0.5)
      disc.rotateZ((random() - 0.5) * 0.5)
      disc.translate((random() - 0.5) * 34, 0.3 + i * 0.045 + random() * 0.4, (random() - 0.5) * 22)
      return disc
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <meshPhysicalMaterial color="#141416" roughness={0.5} clearcoat={0.5} clearcoatRoughness={0.4} />
      </mesh>
    </>
  )
}
