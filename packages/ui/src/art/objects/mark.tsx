import { useMemo } from "react"
import * as THREE from "three"
import { MARK_BARS, MARK_HEIGHT, MARK_MAIN, MARK_WIDTH } from "../../components/brand/mark.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, roundedPolygon, roundedRect } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Namera mark", group: "Moments", rotation: [0.16, -0.5, 0.02] }

const DEPTH = 0.22
const BEVEL = 0.018
/** Where a block's front face sits. */
const FRONT = DEPTH / 2 + BEVEL

/** A point of the mark's 180 × 148 box, as a unit-tall coordinate centred on the origin, y up. */
const at = (x: number, y: number) => [(x - MARK_WIDTH / 2) / MARK_HEIGHT, (MARK_HEIGHT / 2 - y) / MARK_HEIGHT] as const

/** The comb's outline; its path is only absolute M, H and V commands. */
function combPoints() {
  const points: Array<readonly [number, number]> = []
  let x = 0
  let y = 0
  for (const [, command, args = ""] of MARK_MAIN.matchAll(/([MHV])([^MHVZ]*)/g)) {
    const n = args.trim().split(/[\s,]+/).map(Number)
    if (command === "M") [x = x, y = y] = n
    else if (command === "H") x = n[0] ?? x
    else y = n[0] ?? y
    points.push(at(x, y))
  }
  // The path ends back where it starts; a repeated point would leave a zero-length edge to round.
  const [first, last] = [points[0]!, points.at(-1)!]
  return first[0] === last[0] && first[1] === last[1] ? points.slice(0, -1) : points
}

interface Bar {
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
}

const bars: ReadonlyArray<Bar> = MARK_BARS.map(([x, y, w, h]) => {
  const [cx, cy] = at(x + w / 2, y + h / 2)
  return { x: cx, y: cy, w: w / MARK_HEIGHT - 0.006, h: h / MARK_HEIGHT - 0.006 }
})

/** A plate with round holes on a staggered grid, for the perforated bar's face. */
function perforatedPlate(w: number, h: number) {
  const plate = roundedRect(w, h, 0.012)
  const step = 0.024
  const rows = Math.floor((h - 0.03) / (step * 0.866))
  const cols = Math.floor((w - 0.03) / step)
  for (let row = 0; row < rows; row++) {
    const offset = row % 2 === 0 ? 0 : step / 2
    const y = (row - (rows - 1) / 2) * step * 0.866
    for (let col = 0; col < cols - (row % 2); col++) {
      const x = (col - (cols - 1) / 2) * step + offset
      const hole = new THREE.Path()
      hole.absarc(x, y, step * 0.32, 0, Math.PI * 2, true)
      plate.holes.push(hole)
    }
  }
  return plate
}

/**
 * Namera's mark as a set of machined blocks, like a premium product render: the comb in gloss black lacquer, each
 * bar a different finish (a perforated steel grille, fine vertical ribs, bead-blasted gunmetal) and the dot in
 * bright steel.
 */
export default function Mark() {
  const geometry = useMemo(() => {
    const block = (w: number, h: number) => extrude(roundedRect(w, h, 0.016), DEPTH, BEVEL, 8)
    const [grille, ribbed, frosted, dot] = bars
    const rib = extrude(roundedRect(0.011, ribbed!.h - 0.04, 0.0055), 0.012, 0.005, 4)
    return {
      comb: extrude(roundedPolygon(combPoints(), 0.012), DEPTH, BEVEL, 10),
      grille: block(grille!.w, grille!.h),
      grillePlate: extrude(perforatedPlate(grille!.w - 0.03, grille!.h - 0.03), 0.008, 0.002, 2),
      ribbed: block(ribbed!.w, ribbed!.h),
      rib,
      ribs: Array.from({ length: 11 }, (_, i) => (i - 5) * ((ribbed!.w - 0.05) / 10)),
      frosted: block(frosted!.w, frosted!.h),
      dot: block(dot!.w, dot!.h)
    }
  }, [])
  const [grille, ribbed, frosted, dot] = bars
  return (
    <group>
      <mesh geometry={geometry.comb}>
        <meshPhysicalMaterial color="#0c0c0e" metalness={0} roughness={0.34} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      <group position={[grille!.x, grille!.y, 0]}>
        <mesh geometry={geometry.grille}>
          <meshPhysicalMaterial color="#070708" metalness={0.2} roughness={0.5} />
        </mesh>
        <mesh geometry={geometry.grillePlate} position-z={FRONT + 0.004}>
          <meshPhysicalMaterial color="#8d9096" metalness={1} roughness={0.34} />
        </mesh>
      </group>
      <group position={[ribbed!.x, ribbed!.y, 0]}>
        <mesh geometry={geometry.ribbed}>
          <meshPhysicalMaterial color="#1b1c1f" metalness={0.9} roughness={0.36} />
        </mesh>
        {geometry.ribs.map((x) => (
          <mesh key={x} geometry={geometry.rib} position={[x, 0, FRONT + 0.004]}>
            <meshPhysicalMaterial color="#7a7d83" metalness={1} roughness={0.3} />
          </mesh>
        ))}
      </group>
      <mesh geometry={geometry.frosted} position={[frosted!.x, frosted!.y, 0]}>
        <meshPhysicalMaterial color="#45474c" metalness={0.9} roughness={0.55} />
      </mesh>
      <mesh geometry={geometry.dot} position={[dot!.x, dot!.y, 0]}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
    </group>
  )
}
