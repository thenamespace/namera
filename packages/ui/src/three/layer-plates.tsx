import { MeshTransmissionMaterial } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { labelTexture, logoTexture, outlineTexture } from "./layer-materials.ts"
import { CHAIN_Y, NAMERA, type Sim, TILE, TILE_H, tileCentre, TILES, TINT } from "./layer-sim.ts"
import { markShapes, rrect } from "./shapes.tsx"
import { ADDITIVE } from "./sprites.tsx"

/* The plates the operations meet: labels, Namera's layer body and mark, and the chain's blocks. */

const HEAT = new THREE.Color(TINT)
const DUMMY = new THREE.Object3D()
const SCRATCH = new THREE.Color()
const FROST_BACKGROUND = new THREE.Color("#08090a")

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

interface ChainProps {
  readonly sim: RefObject<Sim>
  /** Logo images, one per chain, engraved on the tiles in order (row by row). */
  readonly logos: ReadonlyArray<string>
}

type LogoMesh = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>

/**
 * The chains: a plate of bevelled tiles, one per chain, each with its logo engraved. A tile that takes an operation
 * pops up, its logo lights and its edge glows; idle tiles tick now and then, like blocks being produced.
 */
export function Chain({ logos, sim }: ChainProps) {
  const tiles = useRef<THREE.InstancedMesh>(null)
  const edges = useRef<THREE.InstancedMesh>(null)
  const marks = useRef<Array<LogoMesh | null>>([])
  const geometry = useMemo(() => new RoundedBoxGeometry(TILE, TILE_H, TILE, 4, 0.09), [])
  const outline = useMemo(() => outlineTexture(), [])
  const textures = useMemo(() => logos.slice(0, TILES).map((url) => logoTexture(url)), [logos])

  useEffect(() => {
    for (let i = 0; i < TILES; i++) edges.current?.setColorAt(i, SCRATCH.setRGB(0, 0, 0))
  }, [])

  useFrame(() => {
    const body = tiles.current
    const rim = edges.current
    if (!body || !rim) return
    for (let i = 0; i < TILES; i++) {
      const [x, z] = tileCentre(i)
      const heat = sim.current.heat[i] ?? 0
      const y = (sim.current.lift[i] ?? 0) * 0.22
      DUMMY.position.set(x, y, z)
      DUMMY.rotation.set(0, 0, 0)
      DUMMY.updateMatrix()
      body.setMatrixAt(i, DUMMY.matrix)
      DUMMY.position.y = y + TILE_H / 2 + 0.004
      DUMMY.rotation.set(-Math.PI / 2, 0, 0)
      DUMMY.updateMatrix()
      rim.setMatrixAt(i, DUMMY.matrix)
      rim.setColorAt(i, SCRATCH.copy(HEAT).multiplyScalar(heat * 1.3))
      const mark = marks.current[i]
      if (mark) {
        mark.position.y = y + TILE_H / 2 + 0.006
        mark.material.opacity = 0.3 + heat * 0.7
      }
    }
    body.instanceMatrix.needsUpdate = true
    rim.instanceMatrix.needsUpdate = true
    if (rim.instanceColor) rim.instanceColor.needsUpdate = true
  })

  return (
    <group position-y={CHAIN_Y}>
      <instancedMesh ref={tiles} args={[geometry, undefined, TILES]} frustumCulled={false}>
        {/* Rough enough that the overhead light doesn't wash the tops grey; the bevels still catch it. */}
        <meshStandardMaterial color="#0d0d10" metalness={0.35} roughness={0.62} envMapIntensity={0.5} />
      </instancedMesh>
      <instancedMesh ref={edges} args={[undefined, undefined, TILES]} renderOrder={2} frustumCulled={false}>
        <planeGeometry args={[TILE, TILE]} />
        <meshBasicMaterial map={outline} transparent depthWrite={false} toneMapped={false} {...ADDITIVE} />
      </instancedMesh>
      {textures.map((texture, i) => (
        <mesh
          key={logos[i]}
          ref={(mark: LogoMesh | null) => {
            marks.current[i] = mark
          }}
          position={[tileCentre(i)[0], TILE_H / 2 + 0.006, tileCentre(i)[1]]}
          rotation-x={-Math.PI / 2}
          renderOrder={3}
        >
          <planeGeometry args={[TILE * 0.46, TILE * 0.46]} />
          <meshBasicMaterial map={texture} transparent opacity={0.3} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
