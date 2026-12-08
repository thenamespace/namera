import { useMemo } from "react"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, floor, roundedCylinder } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Pegboard",
  camera: { position: [0, 3.2, 13], target: [0, 0.3, -2], fov: 32, fStop: 0.2 }
}

/** A dense grid of short rounded pegs; a few stand taller, so the eye finds a rhythm in the grid. */
export default function PegboardField() {
  const geometry = useMemo(() => {
    const parts = floor(40, 30, 0.9, 0, 81).map(({ t, x, z }) => {
      const height = t > 0.93 ? 1.2 + t * 0.6 : 0.4
      const peg = roundedCylinder(0.26, height, 0.1, 40)
      peg.translate(x, height / 2, z - 6)
      return peg
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground color="#0e0e10" roughness={0.45} />
      <mesh geometry={geometry}>
        <meshPhysicalMaterial color="#131315" roughness={0.36} clearcoat={0.7} clearcoatRoughness={0.2} />
      </mesh>
    </>
  )
}
