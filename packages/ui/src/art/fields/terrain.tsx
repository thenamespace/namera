import { useMemo } from "react"
import * as THREE from "three"
import type { ArtFieldMeta } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Terrain",
  camera: { position: [0, 9, 14], target: [0, 0, -4], fov: 32, fStop: 0.35 },
  light: "left"
}

/** Ridged hills summed from a few bent sine waves, a dark relief map raked by a low light. */
function height(x: number, z: number) {
  let h = 0
  let amplitude = 1.6
  let frequency = 0.12
  for (let octave = 0; octave < 5; octave++) {
    const ridge = 1 - Math.abs(Math.sin(x * frequency + Math.sin(z * frequency * 1.3 + octave) * 1.7 + octave * 2.1))
    h += ridge * ridge * amplitude
    amplitude *= 0.45
    frequency *= 2.1
  }
  return h
}

export default function TerrainField() {
  const geometry = useMemo(() => {
    const surface = new THREE.PlaneGeometry(64, 44, 512, 352)
    surface.rotateX(-Math.PI / 2)
    const position = surface.attributes.position!
    for (let i = 0; i < position.count; i++) position.setY(i, height(position.getX(i), position.getZ(i)))
    surface.computeVertexNormals()
    return surface
  }, [])
  return (
    <mesh geometry={geometry} position={[0, -1.5, -8]}>
      <meshPhysicalMaterial color="#1b1b1e" roughness={0.6} metalness={0.2} />
    </mesh>
  )
}
