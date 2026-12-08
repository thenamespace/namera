import { useMemo } from "react"
import * as THREE from "three"
import { BrushedSteel, DarkSteel, PolishedSteel } from "./materials.tsx"

/* Hand-modelled objects for editorial art. Each is built from its own outline, not an icon: a polished frame, a
   recessed brushed face, real cut-outs, rounded bevels. One unit tall. */

const extrude = (shapes: THREE.Shape | Array<THREE.Shape>, depth: number, bevel: number, segments = 12) => {
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: segments,
    curveSegments: 64
  })
  geometry.translate(0, 0, -depth / 2)
  return geometry
}

/** A shield outline: a top edge that dips gently between two rounded shoulders, full sides swelling to a soft
    point. `inset` pulls it in evenly for the frame's inner edge and the face. */
function shieldOutline(inset = 0) {
  const w = 1 - inset * 2
  const half = w / 2
  const top = 0.5 - inset
  const bottom = -0.6 + inset * 1.5
  const shape = new THREE.Shape()
  shape.moveTo(-half + 0.1, top)
  shape.quadraticCurveTo(0, top - 0.06, half - 0.1, top)
  shape.quadraticCurveTo(half, top + 0.01, half, top - 0.1)
  shape.bezierCurveTo(half + 0.02, -0.12, 0.3, -0.42, 0, bottom)
  shape.bezierCurveTo(-0.3, -0.42, -half - 0.02, -0.12, -half, top - 0.1)
  shape.quadraticCurveTo(-half, top + 0.01, -half + 0.1, top)
  return shape
}

/** A keyhole: a circle over a tapered slot. */
function keyhole() {
  const path = new THREE.Path()
  const r = 0.1
  const cy = 0.04
  const angle = Math.asin(0.045 / r)
  path.absarc(0, cy, r, -Math.PI / 2 - angle, -Math.PI / 2 + angle + Math.PI * 2, true)
  path.lineTo(0.07, -0.24)
  path.lineTo(-0.07, -0.24)
  path.closePath()
  return path
}

/** A shield with a keyhole: a thick polished frame around a recessed brushed face, the keyhole cut through. */
export function Shield() {
  const [frame, face] = useMemo(() => {
    const outer = shieldOutline()
    outer.holes = [shieldOutline(0.085)]
    const plate = shieldOutline(0.095)
    plate.holes = [keyhole()]
    return [extrude(outer, 0.16, 0.035), extrude(plate, 0.08, 0.018)]
  }, [])
  return (
    <group>
      <mesh geometry={frame}>
        <PolishedSteel />
      </mesh>
      <mesh geometry={face} position-z={-0.03}>
        <BrushedSteel />
      </mesh>
      <mesh position-z={-0.09}>
        <planeGeometry args={[0.85, 1]} />
        <DarkSteel />
      </mesh>
    </group>
  )
}

export const OBJECTS = { shield: Shield } as const
export type ArtObjectId = keyof typeof OBJECTS
