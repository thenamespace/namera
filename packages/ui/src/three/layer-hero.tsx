import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { type CSSProperties, type RefObject, useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { useMediaQuery } from "usehooks-ts"
import { cn } from "../lib/cn.ts"
import { BlendFunction, Bloom, EffectComposer, Noise, ToneMapping, ToneMappingMode, Vignette } from "./effects.tsx"
import { makeLayerMaterial, streakTexture } from "./layer-materials.ts"
import { Chain, NameraBody, NameraMark, PlateLabel } from "./layer-plates.tsx"
import {
  CHAIN_Y,
  COLS,
  DENY,
  type Events,
  FALLBACK_ORIGINS,
  GAP,
  type LayerLanding,
  type LayerMesh,
  type LayerShot,
  makeSim,
  MAX_AGENTS,
  NAMERA,
  type Origin,
  ORIGIN_MIN_Y,
  ORIGIN_Z,
  ROWS,
  STACK_CENTER_Y,
  step,
  STREAK_LENGTH,
  STREAKS,
  TILE,
  TILE_H,
  TINT
} from "./layer-sim.ts"
import { ADDITIVE } from "./sprites.tsx"
import { Studio } from "./studio.tsx"

const FALLING = new THREE.Color("#eef0f4")
const PASSING = new THREE.Color("#ffffff")
const REFUSED = new THREE.Color(DENY)
const UP = new THREE.Vector3(0, 1, 0)
// Scratch objects for writing instance matrices and colours each frame.
const DUMMY = new THREE.Object3D()
const SCRATCH = new THREE.Color()
const BACK = new THREE.Vector3()
const PROBE = new THREE.Vector3()
/** Room left under the chain plate, in px. */
const STAGE_GAP = 44

interface SceneProps {
  readonly reduce: boolean
  readonly agents: number
  /** The agents' cards on the page; each fires from its bottom centre. */
  readonly origins: RefObject<ReadonlyArray<HTMLElement | null>> | undefined
  /** The element the stack is framed in, if not the whole canvas. */
  readonly stage: RefObject<HTMLElement | null> | undefined
  readonly events: RefObject<Events>
  readonly logos: ReadonlyArray<string>
}

function Stack({ agents, events, logos, origins, reduce }: SceneProps) {
  const camera = useThree((state) => state.camera)
  const canvas = useThree((state) => state.gl.domElement)
  const namera = useMemo(() => makeLayerMaterial({ ...NAMERA, tint: TINT, deny: DENY, alpha: 0.6, grid: 0.8 }), [])
  const underside = useMemo(
    () => makeLayerMaterial({ ...NAMERA, tint: TINT, deny: DENY, alpha: 0.22, grid: 0.8 }),
    []
  )
  const texture = useMemo(() => streakTexture(), [])
  const layers = useRef<Array<LayerMesh | null>>([])
  const streaks = useRef<THREE.InstancedMesh>(null)
  const heads = useRef<THREE.InstancedMesh>(null)
  const sim = useRef(makeSim())
  const count = Math.min(agents, MAX_AGENTS) || MAX_AGENTS

  // A card's bottom centre, cast into the scene at ORIGIN_Z; hidden cards fall back to a spot above the layer.
  const origin: Origin = (agent, out) => {
    const card = origins?.current[agent]
    const fallback = FALLBACK_ORIGINS[agent % FALLBACK_ORIGINS.length] ?? [0, 3, 0]
    if (!card || card.offsetParent === null) {
      out.set(fallback[0], fallback[1], fallback[2])
      return
    }
    const box = card.getBoundingClientRect()
    const frame = canvas.getBoundingClientRect()
    const x = ((box.left + box.width / 2 - frame.left) / frame.width) * 2 - 1
    const y = -(((box.bottom - frame.top) / frame.height) * 2 - 1)
    out.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize()
    const t = (ORIGIN_Z - camera.position.z) / out.z
    out.multiplyScalar(t).add(camera.position)
    out.y = Math.max(out.y, ORIGIN_MIN_Y)
  }

  useEffect(() => {
    for (let i = 0; i < STREAKS; i++) {
      streaks.current?.setColorAt(i, SCRATCH.setRGB(0, 0, 0))
      heads.current?.setColorAt(i, SCRATCH)
    }
  }, [])

  useFrame((_, delta) => {
    const s = sim.current
    const [top, under] = layers.current
    if (reduce) {
      if (s.prerolled) return
      // Reduced motion: settle a few seconds of traffic once, then hold that frame.
      for (let i = 0; i < 300; i++) step(s, top ?? null, count, origin, 1 / 60, {})
      s.prerolled = true
    } else {
      step(s, top ?? null, count, origin, Math.min(delta, 1 / 20), events.current)
    }
    for (const layer of layers.current) if (layer) layer.material.uniforms.uTime.value = s.t
    // The underside shows the same ripples, fainter.
    if (under && top) under.material.uniforms.uRipples.value = top.material.uniforms.uRipples.value

    const trails = streaks.current
    const cores = heads.current
    if (!trails || !cores) return
    // Each operation is a comet: a bright core with a tapered trail behind it.
    s.streaks.forEach((streak, i) => {
      if (streak.state === 0) {
        DUMMY.scale.setScalar(0)
        DUMMY.updateMatrix()
        trails.setMatrixAt(i, DUMMY.matrix)
        cores.setMatrixAt(i, DUMMY.matrix)
        return
      }
      const fade = streak.state === 3 ? 1 - streak.age / 0.5 : 1
      const length = STREAK_LENGTH * fade
      if (streak.state === 1) SCRATCH.copy(FALLING).multiplyScalar(Math.min(1, streak.k * 6) * 1.3)
      else if (streak.state === 2) SCRATCH.copy(PASSING).multiplyScalar(1.4)
      else SCRATCH.copy(REFUSED).multiplyScalar(1.6 * fade)

      BACK.copy(streak.dir).negate()
      DUMMY.quaternion.setFromUnitVectors(UP, BACK)
      DUMMY.position.copy(streak.at).addScaledVector(BACK, length / 2)
      DUMMY.scale.set(1, Math.max(length, 0.001) / STREAK_LENGTH, 1)
      DUMMY.updateMatrix()
      trails.setMatrixAt(i, DUMMY.matrix)
      trails.setColorAt(i, SCRATCH)

      DUMMY.quaternion.identity()
      DUMMY.position.copy(streak.at)
      DUMMY.scale.setScalar(Math.max(fade, 0.001))
      DUMMY.updateMatrix()
      cores.setMatrixAt(i, DUMMY.matrix)
      cores.setColorAt(i, SCRATCH.multiplyScalar(1.6))
    })
    for (const instanced of [trails, cores]) {
      instanced.instanceMatrix.needsUpdate = true
      if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true
    }
  })

  return (
    <>
      {/* Namera */}
      <mesh
        ref={(layer: LayerMesh | null) => {
          layers.current[0] = layer
        }}
        rotation-x={-Math.PI / 2}
        material={namera}
        renderOrder={2}
      >
        <planeGeometry args={[NAMERA.width, NAMERA.depth]} />
      </mesh>
      <mesh
        ref={(layer: LayerMesh | null) => {
          layers.current[1] = layer
        }}
        rotation-x={-Math.PI / 2}
        position-y={-0.14}
        material={underside}
        renderOrder={1}
      >
        <planeGeometry args={[NAMERA.width, NAMERA.depth]} />
      </mesh>
      <NameraBody />
      <NameraMark sim={sim} />
      <PlateLabel text="NAMERA" x={-NAMERA.width / 2 + 0.5} y={0} z={NAMERA.depth / 2 - 0.45} />

      {/* The chain */}
      <Chain sim={sim} logos={logos} />
      <PlateLabel
        text="ONCHAIN"
        x={-(COLS * (TILE + GAP)) / 2 + 0.1}
        y={CHAIN_Y + TILE_H / 2 + 0.02}
        z={(ROWS * (TILE + GAP)) / 2 + 0.25}
      />

      <instancedMesh ref={streaks} args={[undefined, undefined, STREAKS]} renderOrder={3} frustumCulled={false}>
        <cylinderGeometry args={[0, 0.05, STREAK_LENGTH, 12, 1, true]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} {...ADDITIVE} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, STREAKS]} renderOrder={4} frustumCulled={false}>
        <icosahedronGeometry args={[0.07, 2]} />
        <meshBasicMaterial transparent depthWrite={false} toneMapped={false} {...ADDITIVE} />
      </instancedMesh>
    </>
  )
}

/**
 * Frames the stack in the stage element: the camera backs off until the layer spans most of the canvas width, then a
 * view offset sets the chain plate's front edge STAGE_GAP above the stage's bottom.
 */
function Rig({ stage }: { readonly stage: RefObject<HTMLElement | null> | undefined }) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const canvas = useThree((state) => state.gl.domElement)
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return
    const frame = canvas.getBoundingClientRect()
    const target = stage?.current?.getBoundingClientRect()
    const top = target ? target.top - frame.top : 0
    const height = target?.height ?? size.height
    const perUnit = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    // Narrow screens let the layer run nearly edge to edge.
    const aspect = size.width / size.height
    // On wide screens it stays about as wide as the headline (at most 1040 px), so it never runs under the buttons.
    const share = aspect > 1.3 ? Math.min(0.72, 1040 / size.width) : 0.96
    const fitWidth = (NAMERA.width + 1.5) / (perUnit * aspect * share)
    const distance = THREE.MathUtils.clamp(fitWidth, 12, 90)
    camera.position.set(0, STACK_CENTER_Y + distance * 0.52, distance)
    camera.lookAt(0, STACK_CENTER_Y, 0)
    camera.clearViewOffset()
    camera.updateMatrixWorld()
    const front = PROBE.set(0, CHAIN_Y - TILE_H / 2, (ROWS * (TILE + GAP)) / 2).project(camera)
    const frontY = ((1 - front.y) / 2) * size.height
    camera.setViewOffset(size.width, size.height, 0, frontY - (top + height - STAGE_GAP), size.width, size.height)
    camera.updateProjectionMatrix()
  }, [camera, canvas, size, stage])
  return null
}

function Scene(props: SceneProps) {
  return (
    <>
      <color attach="background" args={["#000"]} />
      <Rig stage={props.stage} />
      <Studio tint="#8a90a3" bounce={1.2} />
      <Stack {...props} />
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.6} luminanceSmoothing={0.2} radius={0.6} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.3} darkness={0.6} />
        <Noise opacity={0.04} premultiply blendFunction={BlendFunction.ADD} />
      </EffectComposer>
    </>
  )
}

function useInView(target: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const element = target.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? true))
    observer.observe(element)
    return () => observer.disconnect()
  }, [target])
  return visible
}

export type { LayerLanding, LayerShot } from "./layer-sim.ts"

const NO_LOGOS: ReadonlyArray<string> = []

export interface LayerHeroProps {
  /** Size and place it; the canvas fills this box. */
  readonly className?: string
  readonly style?: CSSProperties
  /** Hold one settled frame. Defaults to the reduced-motion preference. */
  readonly reduce?: boolean
  /** How many agents fire, up to five. */
  readonly agents?: number
  /** The agents' cards, anywhere on the page: each fires from its bottom centre. Hidden cards fire from above. */
  readonly origins?: RefObject<ReadonlyArray<HTMLElement | null>>
  /** Logo images for the chain plate, one per chain, engraved on its tiles row by row (up to 35). */
  readonly chainLogos?: ReadonlyArray<string>
  /** Where to frame the layers, if not the whole box: the stack is fitted inside this element. */
  readonly stage?: RefObject<HTMLElement | null>
  /** Called as an agent fires an operation. For an allowed one, return the index of the chain (in `chainLogos`) it
      lands on; otherwise it lands on a random chain. */
  readonly onFire?: (shot: LayerShot) => LayerLanding
  /** Called as an operation reaches the permission layer. */
  readonly onDecision?: (shot: LayerShot) => void
}

/**
 * Namera between agents and the chain: agents fire operations at the permission layer as light.
 * Allowed ones ripple violet, pass through and light one of the chain's blocks below; refused ones
 * stop at the layer in red. Its own canvas for postprocessing; it stops rendering when scrolled out
 * of view. Decorative.
 */
export function LayerHero(
  { agents = MAX_AGENTS, chainLogos = NO_LOGOS, className, onDecision, onFire, origins, reduce, stage, style }:
    LayerHeroProps
) {
  const prefersReduced = useMediaQuery("(prefers-reduced-motion: reduce)")
  const still = reduce ?? prefersReduced
  const holder = useRef<HTMLDivElement>(null)
  const visible = useInView(holder)
  const events = useRef<Events>({ onFire, onDecision })
  useEffect(() => {
    events.current = { onFire, onDecision }
  }, [onFire, onDecision])
  return (
    <div ref={holder} data-slot="layer-hero" aria-hidden="true" className={cn("relative", className)} style={style}>
      <Canvas
        dpr={[1, 2]}
        frameloop={!visible ? "never" : still ? "demand" : "always"}
        camera={{ fov: 30, position: [0, 6, 15], near: 0.1, far: 90 }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <Scene reduce={still} agents={agents} events={events} logos={chainLogos} origins={origins} stage={stage} />
      </Canvas>
    </div>
  )
}
