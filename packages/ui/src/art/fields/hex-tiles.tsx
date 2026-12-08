import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { Ground } from "./parts/ground.tsx"
import type { ArtFieldMeta } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Hex tiles",
  camera: { position: [-3, 11, 12], target: [0, 0.5, -2], fov: 30, fStop: 0.35 }
}

/** A honeycomb of bevelled hexagonal prisms, their heights rising and falling in slow swells. */
export default function HexTileField() {
  const geometry = useMemo(() => {
    const size = 0.95
    const hexagon = new THREE.Shape()
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + Math.PI / 6
      const x = Math.cos(angle) * size
      const y = Math.sin(angle) * size
      if (i === 0) hexagon.moveTo(x, y)
      else hexagon.lineTo(x, y)
    }
    const parts: Array<THREE.BufferGeometry> = []
    const pitch = size * Math.sqrt(3) + 0.12
    for (let row = -9; row <= 9; row++) {
      for (let column = -12; column <= 12; column++) {
        const x = (column + (row % 2 === 0 ? 0 : 0.5)) * pitch
        const z = row * pitch * 0.866 - 3
        const height = 0.5 + Math.max(0, Math.sin(x * 0.22 + 0.6) * Math.cos(z * 0.27) * 1.5)
        const prism = new THREE.ExtrudeGeometry(hexagon, {
          depth: height,
          bevelEnabled: true,
          bevelThickness: 0.06,
          bevelSize: 0.06,
          bevelSegments: 3
        })
        prism.rotateX(-Math.PI / 2)
        prism.translate(x, 0, z)
        parts.push(prism)
      }
    }
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <meshPhysicalMaterial color="#141416" roughness={0.4} clearcoat={0.6} clearcoatRoughness={0.2} />
      </mesh>
    </>
  )
}
