import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { type ArtObjectMeta, circle, extrude, finish } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Gauge", group: "Money", rotation: [-0.1, -0.38, 0] }

const FROM = (Math.PI * 5) / 4
const SWEEP = (Math.PI * 3) / 2
const NEEDLE = FROM - SWEEP * 0.72

/** The scale: 31 raised ticks on a 270° arc, every fifth one long. */
function ticks() {
  return mergeGeometries(
    Array.from({ length: 31 }, (_, i) => {
      const angle = FROM - (i / 30) * SWEEP
      const major = i % 5 === 0
      const length = major ? 0.07 : 0.035
      const r = 0.33 - length / 2
      return new THREE.BoxGeometry(length, major ? 0.016 : 0.009, 0.012)
        .rotateZ(angle)
        .translate(Math.cos(angle) * r, Math.sin(angle) * r, 0)
    })
  )
}

/** An arc band `width` wide from `start` sweeping clockwise by `sweep`. */
function arc(radius: number, width: number, start: number, sweep: number) {
  const shape = new THREE.Shape()
  shape.absarc(0, 0, radius + width / 2, start, start - sweep, true)
  shape.absarc(0, 0, radius - width / 2, start - sweep, start, false)
  return shape
}

/** A tapered needle from a counterweight tail to a fine point, pointing along +x. */
function needle() {
  const shape = new THREE.Shape()
  shape.moveTo(-0.09, 0)
  shape.lineTo(-0.08, 0.02)
  shape.lineTo(0, 0.016)
  shape.lineTo(0.3, 0.003)
  shape.lineTo(0.31, 0)
  shape.lineTo(0.3, -0.003)
  shape.lineTo(0, -0.016)
  shape.lineTo(-0.08, -0.02)
  return shape
}

/** A dial gauge: a thick polished bezel round a brushed face, a raised scale of ticks over a gunmetal arc with a
    polished redline segment, and a polished needle on a domed hub. */
export default function Gauge() {
  const [bezel, face, scale, band, zone, pointer, hub] = useMemo(() => {
    const ring = circle(0.5)
    ring.holes = [circle(0.42)]
    return [
      extrude(ring, 0.14, 0.03, 8),
      extrude(circle(0.425), 0.06, 0.01, 4),
      ticks(),
      extrude(arc(0.37, 0.025, FROM, SWEEP * 0.75), 0.008, 0.004, 3),
      extrude(arc(0.37, 0.025, FROM - SWEEP * 0.78, SWEEP * 0.22), 0.012, 0.005, 3),
      extrude(needle(), 0.012, 0.006, 4),
      extrude(circle(0.05), 0.03, 0.015, 6)
    ]
  }, [])
  return (
    <group>
      <mesh geometry={bezel}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={face} position-z={-0.02}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <group position-z={0.025}>
        <mesh geometry={scale}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
        <mesh geometry={band}>
          <meshPhysicalMaterial {...finish.gunmetal} />
        </mesh>
        <mesh geometry={zone}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
        <mesh geometry={pointer} position-z={0.03} rotation-z={NEEDLE}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
        <mesh geometry={hub} position-z={0.04}>
          <meshPhysicalMaterial {...finish.gunmetal} />
        </mesh>
      </group>
    </group>
  )
}
