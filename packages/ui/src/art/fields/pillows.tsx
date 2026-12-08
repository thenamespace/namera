import { useMemo } from "react"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { MatteBlack } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, floor } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Pillows",
  camera: { position: [0, 12, 10], target: [0, 0, -1.5], fov: 32, fStop: 0.35 },
  light: "right"
}

/** Soft square cushions, puffed in the middle, laid in a grid that has been nudged out of true. */
export default function PillowField() {
  const geometry = useMemo(() => {
    const parts = floor(14, 10, 2.5, 0.35, 121).map(({ t, x, z }) => {
      const pillow = new RoundedBoxGeometry(2.2, 0.7, 2.2, 6, 0.32)
      const position = pillow.attributes.position!
      for (let i = 0; i < position.count; i++) {
        const px = position.getX(i)
        const pz = position.getZ(i)
        const puff = Math.cos((px / 2.2) * Math.PI) * Math.cos((pz / 2.2) * Math.PI)
        position.setY(i, position.getY(i) * (1 + 0.45 * puff))
      }
      pillow.computeVertexNormals()
      pillow.rotateY((t - 0.5) * 0.3)
      pillow.rotateX((t - 0.5) * 0.12)
      pillow.translate(x, 0.45, z - 2)
      return pillow
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <MatteBlack />
      </mesh>
    </>
  )
}
