import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { Ground } from "./parts/ground.tsx"
import type { ArtFieldMeta } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Folds",
  camera: { position: [-6, 8, 13], target: [0, 1, -2], fov: 30, fStop: 0.3 },
  light: "right"
}

/** Pleated strips: a sheet creased into sharp accordion folds, each strip swinging in a slow curve. */
export default function FoldField() {
  const geometry = useMemo(() => {
    const strips: Array<THREE.BufferGeometry> = []
    for (let strip = 0; strip < 5; strip++) {
      const sheet = new THREE.PlaneGeometry(48, 3.4, 960, 24)
      sheet.rotateX(-Math.PI / 2)
      const position = sheet.attributes.position!
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i)
        const z = position.getZ(i)
        const pleat = Math.abs(((x / 0.7) % 2 + 2) % 2 - 1)
        const sway = Math.sin(x * 0.12 + strip) * 1.4
        const lift = 0.3 + strip * 0.04
        position.setXYZ(i, x, lift + pleat * 0.55 * (1 - Math.abs(z) / 3.4), z + sway - 12 + strip * 4.2)
      }
      sheet.computeVertexNormals()
      strips.push(sheet)
    }
    return mergeGeometries(strips)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color="#18181b"
          roughness={0.45}
          clearcoat={0.4}
          clearcoatRoughness={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  )
}
