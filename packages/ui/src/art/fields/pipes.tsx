import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { GlossBlack } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, seeded } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Pipes",
  camera: { position: [4, 10, 13], target: [0, 0.8, -2], fov: 30, fStop: 0.3 }
}

/** Thick tubes bent into arches, nested inside each other in rows like a radiator seen up close. */
export default function PipeField() {
  const geometry = useMemo(() => {
    const random = seeded(91)
    const parts: Array<THREE.BufferGeometry> = []
    for (let row = 0; row < 7; row++) {
      const z = -14 + row * 3
      const x0 = (random() - 0.5) * 6
      for (let group = -3; group <= 3; group++) {
        const cx = x0 + group * 7 + (random() - 0.5)
        const nested = 2 + Math.floor(random() * 2)
        for (let n = 0; n < nested; n++) {
          const span = 1.1 + n * 0.95
          const leg = 0.4 + random() * 1.2
          const path = new THREE.CurvePath<THREE.Vector3>()
          path.add(new THREE.LineCurve3(new THREE.Vector3(cx - span, 0, z), new THREE.Vector3(cx - span, leg, z)))
          const arc = new THREE.EllipseCurve(cx, leg, span, span, Math.PI, 0, true)
          const points = arc.getPoints(48).map((p) => new THREE.Vector3(p.x, p.y, z))
          path.add(new THREE.CatmullRomCurve3(points))
          path.add(new THREE.LineCurve3(new THREE.Vector3(cx + span, leg, z), new THREE.Vector3(cx + span, 0, z)))
          parts.push(new THREE.TubeGeometry(path, 160, 0.34, 32, false))
        }
      }
    }
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <GlossBlack />
      </mesh>
    </>
  )
}
