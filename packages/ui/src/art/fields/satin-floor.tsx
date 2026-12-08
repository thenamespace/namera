import { useMemo } from "react"
import * as THREE from "three"
import type { ArtFieldMeta } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Satin floor",
  camera: { position: [0, 6.5, 14], target: [0, -0.5, -4], fov: 34, fStop: 0.4 },
  light: "top"
}

/**
 * A dark satin floor in long, low swells running diagonally away, lit from the right so each crest carries one
 * soft streak of light. Fills the lower part of the frame and leaves the top black: a ground for a hero.
 */
export default function SatinFloorField() {
  const geometry = useMemo(() => {
    const sheet = new THREE.PlaneGeometry(80, 50, 480, 300)
    sheet.rotateX(-Math.PI / 2)
    const position = sheet.attributes.position!
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i)
      const z = position.getZ(i)
      const phase = z * 1.15 + Math.sin(x * 0.07) * 1.6
      position.setY(i, Math.sin(phase) * 0.5 * (0.8 + 0.2 * Math.sin(x * 0.05 + z * 0.03)))
    }
    sheet.computeVertexNormals()
    return sheet
  }, [])
  return (
    <mesh geometry={geometry} position={[0, -1.2, -2]} rotation-y={0.38}>
      <meshPhysicalMaterial color="#0d0d0f" metalness={0} roughness={0.42} clearcoat={0.6} clearcoatRoughness={0.3} />
    </mesh>
  )
}
