import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { around, type ArtObjectMeta, circle, extrude, finish, inset } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Eye", group: "Security", rotation: [-0.1, -0.34, 0] }

/** An almond: two arcs meeting in sharp corners. Counter-clockwise from the outer corner. */
function almond() {
  const shape = new THREE.Shape()
  shape.moveTo(0.5, 0)
  shape.bezierCurveTo(0.3, 0.32, -0.3, 0.32, -0.5, 0)
  shape.bezierCurveTo(-0.3, -0.32, 0.3, -0.32, 0.5, 0)
  return inset(shape.getPoints(48), 0).getPoints()
}

/** An eye: a polished almond lid round a brushed recess, a ribbed gunmetal iris with a polished limbal ring, and a
    glossy black pupil. */
export default function Eye() {
  const [lid, white, iris, limbus, fibres] = useMemo(() => {
    const outline = almond()
    const frame = new THREE.Shape(outline)
    frame.holes = [inset(outline, 0.05)]
    const band = circle(0.165)
    band.holes = [circle(0.145)]
    const strands = around(36, 0.115).map(([x, y, angle]) =>
      new THREE.BoxGeometry(0.05, 0.006, 0.01).rotateZ(angle).translate(x, y, 0)
    )
    return [
      extrude(frame, 0.12, 0.03, 8),
      extrude(inset(outline, 0.055), 0.04, 0.01, 4),
      extrude(circle(0.16), 0.03, 0.008, 4),
      extrude(band, 0.02, 0.008, 4),
      mergeGeometries(strands)
    ]
  }, [])
  return (
    <group>
      <mesh geometry={lid}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={white} position-z={-0.02}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <group position-z={0.02}>
        <mesh geometry={iris}>
          <meshPhysicalMaterial {...finish.gunmetal} />
        </mesh>
        <mesh geometry={limbus} position-z={0.01}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
        <mesh geometry={fibres} position-z={0.026}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
        <mesh position-z={0.024} scale={[1, 1, 0.45]}>
          <sphereGeometry args={[0.07, 48, 32]} />
          <meshPhysicalMaterial color="#050506" roughness={0.08} clearcoat={1} clearcoatRoughness={0.05} />
        </mesh>
      </group>
    </group>
  )
}
