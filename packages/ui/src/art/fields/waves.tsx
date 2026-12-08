import { useMemo } from "react"
import * as THREE from "three"
import type { ArtFieldMeta } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Waves",
  camera: { position: [0, 7, 14], target: [0, 0, -3], fov: 32, fStop: 0.3 },
  light: "top"
}

/** One glossy sheet rolling in long swells that bend as they travel, like liquid caught mid-motion. */
export default function WaveField() {
  const geometry = useMemo(() => {
    const sheet = new THREE.PlaneGeometry(60, 40, 420, 280)
    sheet.rotateX(-Math.PI / 2)
    const position = sheet.attributes.position!
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i)
      const z = position.getZ(i)
      const phase = z * 1.5 + Math.sin(x * 0.12) * 2.4 + Math.sin(x * 0.05 + 1) * 1.2
      position.setY(i, Math.sin(phase) * 0.5 * (0.75 + 0.25 * Math.sin(x * 0.09 + z * 0.04)))
    }
    sheet.computeVertexNormals()
    return sheet
  }, [])
  return (
    <mesh geometry={geometry} position={[0, -0.5, -2]}>
      <meshPhysicalMaterial color="#0e0e10" metalness={0} roughness={0.45} clearcoat={0.55} clearcoatRoughness={0.28} />
    </mesh>
  )
}
