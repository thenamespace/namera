import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { Graphite } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, floor } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Pyramids",
  camera: { position: [0, 7, 13], target: [0, 0, -3], fov: 30, fStop: 0.3 },
  light: "left"
}

/** A studded metal relief of square pyramids, crisp faces catching the key on one side only. */
export default function PyramidField() {
  const geometry = useMemo(() => {
    const parts = floor(26, 20, 1.3, 0, 151).map(({ t, x, z }) => {
      const height = t > 0.9 ? 1.5 : 0.75
      const pyramid = new THREE.ConeGeometry(0.88, height, 4, 1)
      pyramid.rotateY(Math.PI / 4)
      pyramid.translate(x, height / 2, z - 5)
      return pyramid.toNonIndexed()
    })
    const merged = mergeGeometries(parts)
    merged.computeVertexNormals()
    return merged
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <Graphite />
      </mesh>
    </>
  )
}
