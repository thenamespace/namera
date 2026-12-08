import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, extrude, finish, inset, turned } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Keyhole plate", group: "Security", rotation: [-0.1, -0.34, 0] }

/** An escutcheon: a tall plate with round ends and a waist. Counter-clockwise from the bottom. */
function plateOutline() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.5)
  shape.bezierCurveTo(0.2, -0.5, 0.24, -0.36, 0.2, -0.2)
  shape.bezierCurveTo(0.17, -0.08, 0.17, 0.08, 0.2, 0.2)
  shape.bezierCurveTo(0.24, 0.36, 0.2, 0.5, 0, 0.5)
  shape.bezierCurveTo(-0.2, 0.5, -0.24, 0.36, -0.2, 0.2)
  shape.bezierCurveTo(-0.17, 0.08, -0.17, -0.08, -0.2, -0.2)
  shape.bezierCurveTo(-0.24, -0.36, -0.2, -0.5, 0, -0.5)
  return inset(shape.getPoints(32), 0).getPoints()
}

/** A keyhole: a round head over a slot that widens toward its foot. */
function keyhole() {
  const path = new THREE.Path()
  const r = 0.07
  const angle = Math.asin(0.028 / r)
  path.absarc(0, 0.05, r, -Math.PI / 2 - angle, -Math.PI / 2 + angle + Math.PI * 2, true)
  path.lineTo(0.05, -0.17)
  path.lineTo(-0.05, -0.17)
  path.closePath()
  return path
}

/** A slotted screw head: a low dome with a slot across it. */
function Screw({ y, turn }: { readonly y: number; readonly turn: number }) {
  const [head, slot] = useMemo(() => {
    const profile: Array<readonly [number, number]> = []
    for (let i = 0; i <= 16; i++) {
      const t = i / 16
      profile.push([0.038 * Math.sin((t * Math.PI) / 2) + 0.0001, 0.022 * Math.cos((t * Math.PI) / 2)])
    }
    return [turned(profile.reverse(), 48), new THREE.BoxGeometry(0.07, 0.01, 0.03)]
  }, [])
  return (
    <group position={[0, y, 0.05]} rotation-z={turn}>
      <mesh geometry={head}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={slot} position-z={0.012}>
        <meshPhysicalMaterial {...finish.recess} />
      </mesh>
    </group>
  )
}

/** A keyhole escutcheon: a polished waisted plate with a raised brushed field, the keyhole cut through both to a
    dark backing, and a slotted screw at each end. */
export default function KeyholePlate() {
  const [frame, field, back] = useMemo(() => {
    const outline = plateOutline()
    const rim = new THREE.Shape(outline)
    rim.holes = [keyhole()]
    const inner = inset(outline, 0.045)
    inner.holes = [keyhole()]
    return [extrude(rim, 0.04, 0.02, 6), extrude(inner, 0.03, 0.01, 6), extrude(new THREE.Shape(outline), 0.02, 0)]
  }, [])
  return (
    <group>
      <mesh geometry={frame}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={field} position-z={0.03}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <mesh geometry={back} position-z={-0.06}>
        <meshPhysicalMaterial {...finish.recess} />
      </mesh>
      <Screw y={0.37} turn={0.5} />
      <Screw y={-0.37} turn={-0.3} />
    </group>
  )
}
