import { MeshTransmissionMaterial } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { labelTexture, logoTexture } from "./layer-materials.ts"
import { CHAIN_Y, COLS, NAMERA, ROWS, type Sim, TILE, TILE_H, TILES, tileX, tileZ, TINT } from "./layer-sim.ts"
import { markShapes, rrect } from "./shapes.tsx"
import { ADDITIVE } from "./sprites.tsx"

/* The plates the operations meet: labels, Namera's layer body and mark, and the chain's blocks. */

const HEAT = new THREE.Color(TINT)
const DUMMY = new THREE.Object3D()
const SCRATCH = new THREE.Color()
const FROST_BACKGROUND = new THREE.Color("#000000")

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
        color="#b9bdc9"
        transparent
        opacity={0.6}
        depthWrite={false}
        toneMapped={false}
        {...ADDITIVE}
      />
    </mesh>
  )
}

/** Namera's layer has a body: frosted glass under its lit face, so the chain shows through it, blurred. */
export function NameraBody() {
  const geometry = useMemo(() => {
    const shape = rrect(NAMERA.width, NAMERA.depth, 0.7)
    return new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false, curveSegments: 24 })
  }, [])
  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2} position-y={-0.135} renderOrder={0}>
      {
        /* Frosted: rough transmission blurs and darkens the chain behind it. Reflections stay low, since at this
          angle they turn the face milky. */
      }
      <MeshTransmissionMaterial
        transmission={1}
        roughness={0.32}
        thickness={0.5}
        ior={1.3}
        chromaticAberration={0.02}
        anisotropicBlur={0.2}
        color="#c9ccd6"
        attenuationColor="#3c3e48"
        attenuationDistance={2.5}
        envMapIntensity={0.15}
        specularIntensity={0.2}
        samples={12}
        resolution={512}
        background={FROST_BACKGROUND}
      />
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

/** Blocks that can carry a logo: every other one, like a chessboard. Logos are dealt across them by a stride
    coprime with their count, so a shorter list still spreads over the whole plate. */
const LOGO_TILES: ReadonlyArray<readonly [number, number]> = Array.from(
  { length: TILES },
  (_, i) => [i % COLS, Math.floor(i / COLS)] as const
).filter(([col, row]) => (col + row) % 2 === 0)
const LOGO_STRIDE = 17

/** A chain logo printed on a block. */
function ChainLogo({ col, row, url }: { readonly col: number; readonly row: number; readonly url: string }) {
  const texture = useMemo(() => logoTexture(url), [url])
  return (
    <mesh position={[tileX(col), TILE_H / 2 + 0.006, tileZ(row)]} rotation-x={-Math.PI / 2} renderOrder={3}>
      <planeGeometry args={[TILE * 0.62, TILE * 0.62]} />
      <meshBasicMaterial map={texture} transparent opacity={0.5} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

interface ChainProps {
  readonly sim: RefObject<Sim>
  /** Logo images, one per chain, printed on every other block. */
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
          color="#0c0c0f"
          metalness={0.2}
          roughness={0.85}
          envMapIntensity={0.3}
        />
      </instancedMesh>
      <instancedMesh ref={glow} args={[undefined, undefined, TILES]} renderOrder={2} frustumCulled={false}>
        <planeGeometry args={[TILE * 0.92, TILE * 0.92]} />
        <meshBasicMaterial transparent depthWrite={false} toneMapped={false} {...ADDITIVE} />
      </instancedMesh>
      {logos.slice(0, LOGO_TILES.length).map((url, i) => {
        const [col, row] = LOGO_TILES[(i * LOGO_STRIDE) % LOGO_TILES.length] ?? [0, 0]
        return <ChainLogo key={url} col={col} row={row} url={url} />
      })}
    </group>
  )
}
