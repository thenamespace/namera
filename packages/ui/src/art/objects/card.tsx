import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { type ArtObjectMeta, extrude, finish, roundedRect } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Card", group: "Money", rotation: [-0.16, -0.46, 0.1] }

/** A chip's contact pads: a rounded plate split by engraved channels into six pads round a centre bar. */
function chipChannels() {
  const bars = [
    new THREE.BoxGeometry(0.17, 0.006, 0.01).translate(0, 0.03, 0),
    new THREE.BoxGeometry(0.17, 0.006, 0.01).translate(0, -0.03, 0),
    new THREE.BoxGeometry(0.006, 0.13, 0.01).translate(-0.03, 0, 0),
    new THREE.BoxGeometry(0.006, 0.13, 0.01).translate(0.03, 0, 0)
  ]
  return mergeGeometries(bars)
}

/** Embossed digits, suggested as four groups of four raised pips. */
function digits() {
  const pips: Array<THREE.BufferGeometry> = []
  for (let group = 0; group < 4; group++) {
    for (let digit = 0; digit < 4; digit++) {
      const x = -0.37 + group * 0.2 + digit * 0.04
      pips.push(extrude(roundedRect(0.026, 0.04, 0.008), 0.006, 0.004, 3).translate(x, 0, 0))
    }
  }
  return mergeGeometries(pips)
}

/** A metal payment card: a brushed slab with a polished edge, a polished chip with engraved pads, contactless
    waves, an embossed number, and a cardholder line. */
export default function Card() {
  const [slab, chip, channels, number, name] = useMemo(
    () => [
      extrude(roundedRect(1, 0.63, 0.06), 0.03, 0.01, 6),
      extrude(roundedRect(0.17, 0.13, 0.025), 0.01, 0.006, 4),
      chipChannels(),
      digits(),
      extrude(roundedRect(0.34, 0.022, 0.01), 0.006, 0.004, 3)
    ],
    []
  )
  return (
    <group>
      <mesh geometry={slab}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <group position-z={0.026}>
        <group position={[-0.3, 0.07, 0]}>
          <mesh geometry={chip}>
            <meshPhysicalMaterial {...finish.polished} />
          </mesh>
          <mesh geometry={channels} position-z={0.009}>
            <meshPhysicalMaterial {...finish.gunmetal} />
          </mesh>
        </group>
        {[0.04, 0.075, 0.11].map((radius) => (
          <mesh key={radius} position={[-0.12, 0.07, 0]} rotation-z={-Math.PI / 4}>
            <torusGeometry args={[radius, 0.007, 12, 48, Math.PI / 2]} />
            <meshPhysicalMaterial {...finish.polished} />
          </mesh>
        ))}
        <mesh geometry={number} position-y={-0.1}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
        <mesh geometry={name} position={[-0.21, -0.2, 0]}>
          <meshPhysicalMaterial {...finish.gunmetal} />
        </mesh>
      </group>
    </group>
  )
}
