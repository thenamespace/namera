import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { type ArtObjectMeta, extrude, finish, roundedRect, turned } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Wallet", group: "Money", rotation: [-0.12, -0.42, 0.03] }

/** Satin black hide: the dark mass the steel details sit on. */
const HIDE = { color: "#1b1b1e", metalness: 0.1, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 } as const

/** Running stitches: short beads spaced along a rounded rectangle just inside an edge. */
function stitches(width: number, height: number, radius: number) {
  const outline = roundedRect(width, height, radius)
  const count = Math.round(outline.getLength() / 0.034)
  const points = outline.getSpacedPoints(count)
  return mergeGeometries(
    points.slice(0, -1).map((point, i) => {
      const next = points[i + 1]!
      const angle = Math.atan2(next.y - point.y, next.x - point.x)
      return new THREE.CapsuleGeometry(0.0045, 0.013, 4, 8).rotateZ(angle + Math.PI / 2).translate(point.x, point.y, 0)
    })
  )
}

/** A billfold: a satin black body edged in stitching, a brushed card standing proud of the top, and a strap across
    the right with a stitched edge and a polished snap. */
export default function Wallet() {
  const [body, card, strap, seam, strapSeam, snap, snapRing] = useMemo(() => {
    const dome: Array<readonly [number, number]> = []
    for (let i = 0; i <= 16; i++) {
      const t = i / 16
      dome.push([0.05 * Math.cos((t * Math.PI) / 2) + 0.0001, 0.025 * Math.sin((t * Math.PI) / 2)])
    }
    return [
      extrude(roundedRect(0.92, 0.64, 0.1), 0.16, 0.05, 10),
      extrude(roundedRect(0.62, 0.4, 0.04), 0.02, 0.006, 4),
      extrude(roundedRect(0.34, 0.24, 0.08), 0.03, 0.015, 6),
      stitches(0.84, 0.56, 0.07),
      stitches(0.28, 0.18, 0.05),
      turned(dome, 64),
      extrude(roundedRect(0.13, 0.13, 0.064), 0.012, 0.006, 4)
    ]
  }, [])
  return (
    <group position-y={-0.08}>
      <mesh geometry={card} position={[-0.08, 0.27, 0.02]}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <mesh geometry={body}>
        <meshPhysicalMaterial {...HIDE} />
      </mesh>
      <mesh geometry={seam} position-z={0.13}>
        <meshPhysicalMaterial {...finish.gunmetal} />
      </mesh>
      <group position={[0.36, 0.02, 0.14]}>
        <mesh geometry={strap}>
          <meshPhysicalMaterial {...HIDE} />
        </mesh>
        <mesh geometry={strapSeam} position-z={0.03}>
          <meshPhysicalMaterial {...finish.gunmetal} />
        </mesh>
        <mesh geometry={snapRing} position={[-0.04, 0, 0.034]}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
        <mesh geometry={snap} position={[-0.04, 0, 0.04]}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
      </group>
    </group>
  )
}
