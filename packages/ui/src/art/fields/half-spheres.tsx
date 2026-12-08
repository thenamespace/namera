import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { GlossBlack } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, seeded } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Half spheres",
  camera: { position: [3, 8, 13], target: [0, 0.3, -3], fov: 30, fStop: 0.3 }
}

/** Domes of every size set into the floor, packed so none overlap, like droplets on glass. */
export default function HalfSphereField() {
  const geometry = useMemo(() => {
    const random = seeded(161)
    const placed: Array<{ x: number; z: number; radius: number }> = []
    for (let attempt = 0; attempt < 6000 && placed.length < 260; attempt++) {
      const radius = 0.3 + random() ** 2 * 1.9
      const x = (random() - 0.5) * 40
      const z = -18 + random() * 22
      if (placed.every((dome) => Math.hypot(dome.x - x, dome.z - z) > dome.radius + radius + 0.12)) {
        placed.push({ x, z, radius })
      }
    }
    const parts = placed.map(({ radius, x, z }) => {
      const dome = new THREE.SphereGeometry(radius, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2)
      dome.translate(x, 0, z)
      return dome
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground color="#0d0d0f" roughness={0.35} />
      <mesh geometry={geometry}>
        <GlossBlack />
      </mesh>
    </>
  )
}
