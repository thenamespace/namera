import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, floor } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Ribbed columns",
  camera: { position: [0, 7, 15], target: [0, 1.5, -2], fov: 30, fStop: 0.3 },
  light: "right"
}

/** A fluted column: a cylinder with rounded ribs running up its sides and a domed cap. */
function column(radius: number, height: number) {
  const ribs = 18
  const shape = new THREE.Shape()
  for (let i = 0; i <= 360; i++) {
    const angle = (i / 360) * Math.PI * 2
    const r = radius * (1 - 0.06 * Math.abs(Math.cos((angle * ribs) / 2)) ** 6)
    if (i === 0) shape.moveTo(Math.cos(angle) * r, Math.sin(angle) * r)
    else shape.lineTo(Math.cos(angle) * r, Math.sin(angle) * r)
  }
  const body = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.05,
    bevelSegments: 4,
    curveSegments: 1
  })
  body.rotateX(-Math.PI / 2)
  return body
}

/** Fluted columns of uneven heights in a staggered grid, like a field of organ pipes. */
export default function RibbedColumnField() {
  const geometry = useMemo(() => {
    const parts = floor(14, 8, 2.6, 0.5, 171).map(({ row, t, x, z }) => {
      const height = 1 + t * t * 4.5
      const body = column(0.8, height)
      body.translate(x + (row % 2) * 1.3, 0, z - 4)
      return body
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color="#151517"
          metalness={0.3}
          roughness={0.35}
          clearcoat={0.7}
          clearcoatRoughness={0.2}
        />
      </mesh>
    </>
  )
}
