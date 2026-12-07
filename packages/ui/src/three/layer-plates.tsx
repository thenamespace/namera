import { useFrame } from "@react-three/fiber"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { labelTexture, logoTexture } from "./layer-materials.ts"
import { CHAIN_Y, COLS, NAMERA, ROWS, type Sim, TILE, TILE_H, TILES, tileX, tileZ, TINT } from "./layer-sim.ts"
import { rim } from "./materials.tsx"
import { markShapes, rrect } from "./shapes.tsx"
import { ADDITIVE } from "./sprites.tsx"

/* The plates the operations meet: labels, Namera's layer body and mark, and the chain's blocks. */

const HEAT = new THREE.Color(TINT).lerp(new THREE.Color("#ffffff"), 0.15)
const DUMMY = new THREE.Object3D()
const SCRATCH = new THREE.Color()

interface PlateLabelProps {
  readonly text: string
  readonly x: number
  readonly y: number
  readonly z: number
}

/** A label printed on a plate's front-left corner. */
export function PlateLabel({ text, x, y, z }: PlateLabelProps) {
  const texture = useMemo(() => labelTexture(text), [text])
  return (
    <mesh position={[x + 1.6, y + 0.005, z]} rotation-x={-Math.PI / 2} renderOrder={4}>
      <planeGeometry args={[3.2, 0.4]} />
      <meshBasicMaterial
        map={texture}
        color="#cfc8ff"
        transparent
        opacity={0.85}
        depthWrite={false}
        toneMapped={false}
        {...ADDITIVE}
      />
    </mesh>
  )
}

/** Namera's layer has a body: smoked glass under its lit face, so the chain shows through it, dimmed. */
export function NameraBody() {
  const geometry = useMemo(() => {
    const shape = rrect(NAMERA.width, NAMERA.depth, 0.7)
    return new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false, curveSegments: 24 })
  }, [])
  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2} position-y={-0.135} renderOrder={0}>
      {/* Unlit on purpose: at this grazing angle any reflection turns the face milky. */}
      <meshBasicMaterial color="#05040b" transparent opacity={0.78} depthWrite={false} />
    </mesh>
  )
}

/** The Namera mark, lit into the layer; it brightens each time an operation is let through. */
export function NameraMark({ sim }: { readonly sim: RefObject<Sim> }) {
  const geometry = useMemo(() => {
    const { bars, main } = markShapes()
    return new THREE.ShapeGeometry([main, ...bars])
  }, [])
  const material = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => {
    if (material.current) material.current.opacity = 0.2 + sim.current.mark * 0.55
  })
  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2} position={[0, 0.006, -0.5]} scale={1.5} renderOrder={3}>
      <meshBasicMaterial
        ref={material}
        color={TINT}
        transparent
        opacity={0.2}
        depthWrite={false}
        toneMapped={false}
        {...ADDITIVE}
      />
    </mesh>
  )
}

/** Tiles (column, row) that carry the chain logos. */
const LOGO_TILES: ReadonlyArray<readonly [number, number]> = [[2, 1], [5, 4], [8, 1], [11, 3]]

/** A chain logo printed on a block. */
function ChainLogo({ col, row, url }: { readonly col: number; readonly row: number; readonly url: string }) {
  const texture = useMemo(() => logoTexture(url), [url])
  return (
    <mesh position={[tileX(col), TILE_H / 2 + 0.006, tileZ(row)]} rotation-x={-Math.PI / 2} renderOrder={3}>
      <planeGeometry args={[TILE * 0.82, TILE * 0.82]} />
      <meshBasicMaterial map={texture} transparent opacity={0.9} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

interface ChainProps {
  readonly sim: RefObject<Sim>
  /** Up to four logo images, printed on blocks across the plate. */
  readonly logos: ReadonlyArray<string>
}

/** The chain: a plate of dark blocks that light where allowed operations land. */
export function Chain({ logos, sim }: ChainProps) {
  const glow = useRef<THREE.InstancedMesh>(null)
  const blocks = useRef<THREE.InstancedMesh>(null)

  useEffect(() => {
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const i = row * COLS + col
        DUMMY.position.set(tileX(col), 0, tileZ(row))
        DUMMY.rotation.set(0, 0, 0)
        DUMMY.scale.setScalar(1)
        DUMMY.updateMatrix()
        blocks.current?.setMatrixAt(i, DUMMY.matrix)
        DUMMY.position.y = TILE_H / 2 + 0.004
        DUMMY.rotation.set(-Math.PI / 2, 0, 0)
        DUMMY.updateMatrix()
        glow.current?.setMatrixAt(i, DUMMY.matrix)
        glow.current?.setColorAt(i, SCRATCH.setRGB(0, 0, 0))
      }
    }
    if (blocks.current) blocks.current.instanceMatrix.needsUpdate = true
    if (glow.current) glow.current.instanceMatrix.needsUpdate = true
  }, [])

  useFrame(() => {
    const instanced = glow.current
    if (!instanced) return
    for (let i = 0; i < TILES; i++) {
      const heat = sim.current.heat[i] ?? 0
      instanced.setColorAt(i, SCRATCH.copy(HEAT).multiplyScalar(heat * 1.4))
    }
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true
  })

  return (
    <group position-y={CHAIN_Y}>
      <instancedMesh ref={blocks} args={[undefined, undefined, TILES]} frustumCulled={false}>
        <boxGeometry args={[TILE, TILE_H, TILE]} />
        {/* Rough, so the overhead light doesn't wash the tops grey; the rim keeps their edges. */}
        <meshStandardMaterial
          color="#0b0b11"
          metalness={0.2}
          roughness={0.85}
          envMapIntensity={0.35}
          {...rim(0.12, 2.8)}
        />
      </instancedMesh>
      <instancedMesh ref={glow} args={[undefined, undefined, TILES]} renderOrder={2} frustumCulled={false}>
        <planeGeometry args={[TILE * 0.92, TILE * 0.92]} />
        <meshBasicMaterial transparent depthWrite={false} toneMapped={false} {...ADDITIVE} />
      </instancedMesh>
      {logos.slice(0, LOGO_TILES.length).map((url, i) => {
        const [col, row] = LOGO_TILES[i] ?? [0, 0]
        return <ChainLogo key={url} col={col} row={row} url={url} />
      })}
    </group>
  )
}
