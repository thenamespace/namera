import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, floor } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Pills",
  camera: { position: [0, 8, 12], target: [0, 0, -1], fov: 30, fStop: 0.25 },
  light: "left"
}

/** Short capsules packed side by side in rows, all one way, a few knocked out of line. */
export default function PillField() {
  const geometry = useMemo(() => {
    const parts = floor(34, 22, 1, 0.08, 71).map(({ column, r, t, x, z }) => {
      const pill = new THREE.CapsuleGeometry(0.4, 1.1, 10, 32)
      pill.rotateX(Math.PI / 2)
      if (t > 0.94) pill.rotateY(r)
      pill.translate(x, 0.4 + (t > 0.97 ? 0.8 : 0), z * 2.05 + (column % 2) * 1.02 - 4)
      return pill
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <meshPhysicalMaterial color="#121214" roughness={0.3} clearcoat={0.8} clearcoatRoughness={0.2} />
      </mesh>
    </>
  )
}
