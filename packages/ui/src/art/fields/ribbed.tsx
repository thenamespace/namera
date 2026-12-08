import { useMemo } from "react"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { GlossBlack } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, pile, ribbedBead, seeded } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Ribbed beads",
  camera: { position: [0, 6, 20], target: [0, 1.6, -3], fov: 30, fStop: 0.25 }
}

export default function RibbedField() {
  const geometry = useMemo(() => {
    const random = seeded(11)
    const parts = pile(80, 38, 20, [1.2, 2], 8).map(({ radius, x, y, z }) => {
      const bead = ribbedBead(radius, 11 + Math.round(random() * 4), 0.06)
      bead.rotateX((random() - 0.5) * 1.4)
      bead.rotateZ((random() - 0.5) * 1.8)
      bead.translate(x, y, z - 2)
      return bead
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <GlossBlack />
      </mesh>
    </>
  )
}
