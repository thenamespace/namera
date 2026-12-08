import { useMemo } from "react"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { SatinBlack } from "../materials.tsx"
import { type ArtFieldMeta, cells, ribbedBead, seeded } from "./shared.ts"

export const meta: ArtFieldMeta = { name: "Ribbed beads" }

export default function RibbedField() {
  const geometry = useMemo(() => {
    const random = seeded(11)
    const parts = cells(9, 6, 1.6, 11).map(({ r, s, x, y, z }) => {
      const bead = ribbedBead(1.3 * s, 14)
      bead.rotateX(random() * 1.2 - 0.6)
      bead.rotateZ(r)
      bead.translate(x, y, z)
      return bead
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <mesh geometry={geometry}>
      <SatinBlack />
    </mesh>
  )
}
