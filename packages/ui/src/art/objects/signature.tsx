import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, circle, extrude, finish, inset, lathe, roundedRectAt } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Signature", group: "Security", rotation: [-0.08, -0.3, 0] }

/** A nib: square shoulders tapering in a long curve to the point. Counter-clockwise from the tip. */
function nibOutline() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.5)
  shape.bezierCurveTo(0.04, -0.36, 0.19, -0.16, 0.19, 0.06)
  shape.lineTo(0.17, 0.26)
  shape.lineTo(-0.17, 0.26)
  shape.lineTo(-0.19, 0.06)
  shape.bezierCurveTo(-0.19, -0.16, -0.04, -0.36, 0, -0.5)
  return inset(shape.getPoints(40), 0).getPoints()
}

/** Curls a flat part round the pen's axis, the way a real nib wraps the feed. */
function curl(geometry: THREE.BufferGeometry) {
  const position = geometry.attributes.position!
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    position.setZ(i, position.getZ(i) - 0.9 * x * x)
  }
  geometry.computeVertexNormals()
  return geometry
}

/** A fountain pen nib on the diagonal: a curled polished blank with a raised brushed face, the breather hole and
    slit cut through, set into a black lacquered grip with a polished band. */
export default function Signature() {
  const [nib, face, section, band] = useMemo(() => {
    const outline = nibOutline()
    const holes = () => [circle(0.04, 0, 0.0), roundedRectAt(0, -0.24, 0.014, 0.4, 0.006)]
    const blank = new THREE.Shape(outline)
    blank.holes = holes()
    const plate = inset(outline, 0.03)
    plate.holes = holes()
    return [
      curl(extrude(blank, 0.03, 0.012, 4)),
      curl(extrude(plate, 0.02, 0.006, 4)),
      lathe([[0, 0], [0.17, 0], [0.19, 0.22], [0.19, 0.4], [0.17, 0.47], [0.1, 0.505], [0, 0.515]], 96),
      new THREE.CylinderGeometry(0.183, 0.176, 0.05, 96, 1)
    ]
  }, [])
  return (
    <group rotation-z={-Math.PI / 5} position={[-0.06, -0.08, 0]} scale={0.76}>
      <mesh geometry={nib}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={face} position-z={0.02}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <group position={[0, 0.24, -0.06]}>
        <mesh geometry={section}>
          <meshPhysicalMaterial
            color="#141416"
            metalness={0}
            roughness={0.25}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>
        <mesh geometry={band} position-y={0.03}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
      </group>
    </group>
  )
}
