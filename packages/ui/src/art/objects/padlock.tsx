import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, circle, extrude, finish, inset, roundedRect } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Padlock", group: "Security", rotation: [-0.1, -0.32, 0.02] }

/** A keyhole: a round head over a slot that widens toward its foot. */
function keyhole() {
  const path = new THREE.Path()
  const r = 0.055
  const angle = Math.asin(0.024 / r)
  path.absarc(0, 0.03, r, -Math.PI / 2 - angle, -Math.PI / 2 + angle + Math.PI * 2, true)
  path.lineTo(0.04, -0.13)
  path.lineTo(-0.04, -0.13)
  path.closePath()
  return path
}

/** A padlock: a tubular polished shackle dropping into a thick body, the body a polished frame round a recessed
    brushed face with the keyhole cut through it. */
export default function Padlock() {
  const [shackle, washer, body, face, back] = useMemo(() => {
    const radius = 0.19
    const path = new THREE.CurvePath<THREE.Vector3>()
    path.add(new THREE.LineCurve3(new THREE.Vector3(-radius, -0.12, 0), new THREE.Vector3(-radius, 0.27, 0)))
    const arc = new THREE.EllipseCurve(0, 0.27, radius, radius, Math.PI, 0, true)
    path.add(
      new THREE.CatmullRomCurve3(arc.getPoints(32).map((point) => new THREE.Vector3(point.x, point.y, 0)))
    )
    path.add(new THREE.LineCurve3(new THREE.Vector3(radius, 0.27, 0), new THREE.Vector3(radius, 0.05, 0)))
    const outline = roundedRect(0.74, 0.56, 0.1).getPoints(12)
    const frame = new THREE.Shape(outline)
    frame.holes = [inset(outline, 0.06)]
    const plate = inset(outline, 0.075)
    plate.holes = [keyhole()]
    return [
      new THREE.TubeGeometry(path, 160, 0.055, 32),
      extrude(circle(0.075), 0.02, 0.01, 4),
      extrude(frame, 0.22, 0.035, 6),
      extrude(plate, 0.12, 0.012, 6),
      extrude(new THREE.Shape(outline), 0.1, 0)
    ]
  }, [])
  return (
    <group>
      <mesh geometry={shackle}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      {[-0.19, 0.19].map((x) => (
        <mesh key={x} geometry={washer} position={[x, 0.13, 0]} rotation-x={Math.PI / 2}>
          <meshPhysicalMaterial {...finish.gunmetal} />
        </mesh>
      ))}
      <group position-y={-0.2}>
        <mesh geometry={body}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
        <mesh geometry={face} position-z={0.02}>
          <meshPhysicalMaterial {...finish.brushed} />
        </mesh>
        <mesh geometry={back} position-z={-0.03}>
          <meshPhysicalMaterial {...finish.recess} />
        </mesh>
      </group>
    </group>
  )
}
