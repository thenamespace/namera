import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, extrude, finish, inset } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Shield", group: "Security", rotation: [-0.1, -0.26, 0.03] }

/** A broad heater shield: two concave sweeps meeting in a low crest, sharp shoulders, sides that swell and then
    curve in to a soft point. Counter-clockwise from the bottom point. */
function shieldOutline() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.52)
  shape.bezierCurveTo(0.24, -0.4, 0.44, -0.2, 0.45, 0.06)
  shape.lineTo(0.45, 0.4)
  shape.quadraticCurveTo(0.2, 0.39, 0, 0.47)
  shape.quadraticCurveTo(-0.2, 0.39, -0.45, 0.4)
  shape.lineTo(-0.45, 0.06)
  shape.bezierCurveTo(-0.44, -0.2, -0.24, -0.4, 0, -0.52)
  // An inset of zero only drops the repeated points where the curves meet.
  return inset(shape.getPoints(48), 0).getPoints()
}

/** A keyhole: a round head over a slot that widens toward its foot. */
function keyhole() {
  const path = new THREE.Path()
  const r = 0.085
  const cy = 0.07
  const neck = 0.035
  const angle = Math.asin(neck / r)
  path.absarc(0, cy, r, -Math.PI / 2 - angle, -Math.PI / 2 + angle + Math.PI * 2, true)
  path.lineTo(0.06, -0.19)
  path.lineTo(-0.06, -0.19)
  path.closePath()
  return path
}

/** A shield with a keyhole: a thick polished frame with a stepped inner lip around a recessed brushed face, the
    keyhole cut clean through to a dark backing. */
export default function Shield() {
  const [frame, lip, face, back] = useMemo(() => {
    const outline = shieldOutline()
    const outer = new THREE.Shape(outline)
    outer.holes = [inset(outline, 0.08)]
    const step = inset(outline, 0.08)
    step.holes = [inset(outline, 0.1)]
    const plate = inset(outline, 0.1)
    plate.holes = [keyhole()]
    return [
      extrude(outer, 0.12, 0.03, 3),
      extrude(step, 0.1, 0.008, 4),
      extrude(plate, 0.05, 0.012, 6),
      extrude(new THREE.Shape(outline), 0.04, 0)
    ]
  }, [])
  return (
    <group>
      <mesh geometry={frame}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={lip} position-z={-0.012}>
        <meshPhysicalMaterial color="#8d9096" metalness={1} roughness={0.2} />
      </mesh>
      <mesh geometry={face} position-z={-0.03}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <mesh geometry={back} position-z={-0.07}>
        <meshPhysicalMaterial {...finish.recess} />
      </mesh>
    </group>
  )
}
