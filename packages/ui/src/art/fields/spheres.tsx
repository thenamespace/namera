import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, pile } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Spheres",
  camera: { position: [0, 7.5, 18], target: [0, 1, -3], fov: 30, fStop: 0.35 }
}

export default function SphereField() {
  const geometry = useMemo(() => {
    const parts = pile(560, 40, 19, [0.7, 1.15], 3).map(({ radius, x, y, z }) => {
      const sphere = new THREE.SphereGeometry(radius, 40, 28)
      sphere.translate(x, y, z - 3)
      return sphere
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <meshPhysicalMaterial color="#0e0e10" roughness={0.42} clearcoat={1} clearcoatRoughness={0.26} />
      </mesh>
    </>
  )
}
