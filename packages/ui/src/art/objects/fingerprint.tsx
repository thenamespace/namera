import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { type ArtObjectMeta, circle, extrude, finish } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Fingerprint", group: "Security", rotation: [-0.14, -0.34, 0] }

const FIELD = 0.35
const RIDGE = 0.0085

/** A ridge: a rounded bead laid along `points`, its ends capped so it reads as engraved, not cut off. */
function ridge(points: ReadonlyArray<THREE.Vector3>) {
  const curve = new THREE.CatmullRomCurve3([...points])
  const tube = new THREE.TubeGeometry(curve, points.length * 2, RIDGE, 10)
  const caps = [points[0]!, points.at(-1)!].map((end) =>
    new THREE.SphereGeometry(RIDGE, 10, 8).translate(end.x, end.y, end.z)
  )
  return [tube, ...caps]
}

/** The print: nested ovals round a core low in the field, each broken by a gap or two, clipped to the disc. */
function print() {
  const parts: Array<THREE.BufferGeometry> = []
  for (let k = 0; k < 11; k++) {
    const rx = 0.035 + k * 0.032
    const ry = rx * 1.3
    const gap = 0.35 + ((k * 2.39) % 1) * 0.9
    const start = -Math.PI / 2 + gap / 2 + (k % 3) * 0.4
    const sweep = Math.PI * 2 - gap
    let run: Array<THREE.Vector3> = []
    for (let i = 0; i <= 140; i++) {
      const angle = start + (i / 140) * sweep
      const point = new THREE.Vector3(Math.cos(angle) * rx, Math.sin(angle) * ry - 0.05, 0)
      const inside = point.length() < FIELD
      // A second, shorter break on the outer ridges, like a bifurcation.
      const forked = k > 4 && Math.abs(i - 70 - k * 3) < 3
      if (inside && !forked) run.push(point)
      if ((!inside || forked || i === 140) && run.length > 3) {
        parts.push(...ridge(run))
        run = []
      } else if (!inside || forked) run = []
    }
  }
  return mergeGeometries(parts)
}

/** A fingerprint seal: a thick polished ring round a gunmetal disc, the print raised from it in polished beads. */
export default function Fingerprint() {
  const [rim, face, ridges] = useMemo(() => {
    const ring = circle(0.48)
    ring.holes = [circle(0.4)]
    return [extrude(ring, 0.12, 0.03, 8), extrude(circle(0.41), 0.06, 0.01, 4), print()]
  }, [])
  return (
    <group>
      <mesh geometry={rim}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={face} position-z={-0.01}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <mesh geometry={ridges} position-z={0.03}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
    </group>
  )
}
