import { useMemo } from "react"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, floor, roundedCylinder } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Pillars",
  camera: { position: [0, 9, 17], target: [0, 1.5, -3], fov: 30, fStop: 0.3 }
}

/** Brushed dark-metal pillars of mixed heights standing in loose rows. */
export default function PillarField() {
  const geometry = useMemo(() => {
    const parts = floor(12, 7, 2.8, 1.2, 201).map(({ t, x, z }) => {
      const height = 1.2 + t * 5
      const pillar = roundedCylinder(0.75, height, 0.06, 96)
      pillar.translate(x, height / 2, z - 5)
      return pillar
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <meshPhysicalMaterial color="#3a3b40" metalness={0.9} roughness={0.3} />
      </mesh>
    </>
  )
}
