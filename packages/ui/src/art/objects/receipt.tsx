import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { type ArtObjectMeta, extrude, finish, roundedRect } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Receipt", group: "Money", rotation: [-0.14, -0.36, 0.04] }

const WIDTH = 0.6
const TEETH = 9

/** The slip: a straight, softly rounded top and a torn zig-zag foot. Counter-clockwise from the bottom left. */
function slip() {
  const half = WIDTH / 2
  const shape = new THREE.Shape()
  shape.moveTo(-half, -0.44)
  for (let i = 0; i < TEETH; i++) {
    const x = -half + ((i + 0.5) / TEETH) * WIDTH
    shape.lineTo(x, -0.5)
    shape.lineTo(-half + ((i + 1) / TEETH) * WIDTH, -0.44)
  }
  shape.lineTo(half, 0.46)
  shape.quadraticCurveTo(half, 0.5, half - 0.04, 0.5)
  shape.lineTo(-half + 0.04, 0.5)
  shape.quadraticCurveTo(-half, 0.5, -half, 0.46)
  return shape
}

/** The printed lines as raised bars: a header, item rows with prices, a dashed rule and a heavy total. */
function print() {
  const bar = (x: number, y: number, width: number, height = 0.018) =>
    extrude(roundedRect(width, height, height / 2 - 0.001), 0.004, 0.002, 2).translate(x, y, 0)
  const rows = [0.18, 0.1, 0.02, -0.06].flatMap((
    y,
    i
  ) => [bar(-0.1 + i * 0.012, y, 0.26 - i * 0.03), bar(0.18, y, 0.1)])
  const rule = Array.from({ length: 12 }, (_, i) => bar(-0.24 + i * 0.044, -0.15, 0.026, 0.008))
  return mergeGeometries([
    bar(0, 0.37, 0.3, 0.04),
    bar(0, 0.3, 0.18),
    ...rows,
    ...rule,
    bar(-0.14, -0.24, 0.18, 0.034),
    bar(0.15, -0.24, 0.14, 0.034)
  ])
}

/** Bends a flat part back along its height, the curl of a slip fresh off the roll. */
function curl(geometry: THREE.BufferGeometry) {
  const position = geometry.attributes.position!
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i)
    position.setZ(i, position.getZ(i) - 0.35 * (y + 0.5) * (y + 0.5) * 0.5)
  }
  geometry.computeVertexNormals()
  return geometry
}

/** A receipt: a brushed slip with a torn zig-zag foot and a gentle curl, its lines printed in raised gunmetal. */
export default function Receipt() {
  const [paper, ink] = useMemo(() => {
    const paperGeometry = extrude(slip(), 0.012, 0.004, 3)
    const inkGeometry = print().translate(0, 0, 0.012)
    return [curl(paperGeometry), curl(inkGeometry)]
  }, [])
  return (
    <group position-z={0.06}>
      <mesh geometry={paper}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <mesh geometry={ink}>
        <meshPhysicalMaterial {...finish.gunmetal} />
      </mesh>
    </group>
  )
}
