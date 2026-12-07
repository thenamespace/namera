import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { type CSSProperties, type RefObject, useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { useMediaQuery } from "usehooks-ts"
import { cn } from "../lib/cn.ts"
import { BlendFunction, Bloom, EffectComposer, Noise, ToneMapping, ToneMappingMode, Vignette } from "./effects.tsx"
import { labelTexture, type LayerMaterial, makeLayerMaterial, RIPPLES, streakTexture } from "./layer-materials.ts"
import { rim } from "./materials.tsx"
import { ADDITIVE } from "./sprites.tsx"
import { Studio } from "./studio.tsx"

const TINT = "#9d8cff"
const DENY = "#ff5a5f"

/* Agents float above Namera's permission layer, with Ethereum's blocks below. */
const CHAIN_Y = -1.9
const NAMERA = { width: 12, depth: 6.2 } as const
/** Ethereum as a plate of blocks: COLS × ROWS tiles of TILE, GAP apart. */
const COLS = 13
const ROWS = 6
const TILE = 0.78
const GAP = 0.12
const TILE_H = 0.16
const TILES = COLS * ROWS
/** Where an agent fires from when its card is hidden (x, y, z). */
const FALLBACK_ORIGINS: ReadonlyArray<readonly [number, number, number]> = [
  [-4.4, 2.6, 1.5],
  [-2.3, 3.2, -2.4],
  [0, 3.6, -1],
  [2.4, 3.1, -2.2],
  [4.4, 2.5, 1.4]
]
/** Cards anywhere on the page fire from this depth, so their shots start in front of the layer. */
const ORIGIN_Z = 2
/** Shots start at least this high, so they always fall onto the layer. */
const ORIGIN_MIN_Y = 1.4
/** The stack's centre in world units, where the camera looks. */
const STACK_CENTER_Y = -0.95
const MAX_AGENTS = 5
const STREAKS = 24
const STREAK_LENGTH = 1.2
/** Shot speed, units per second. */
const SHOT_SPEED = 5.5

const FALLING = new THREE.Color("#d9d4ff")
const PASSING = new THREE.Color(TINT).lerp(new THREE.Color("#ffffff"), 0.3)
const REFUSED = new THREE.Color(DENY)
const HEAT = new THREE.Color(TINT).lerp(new THREE.Color("#ffffff"), 0.15)
const UP = new THREE.Vector3(0, 1, 0)
// Scratch objects for writing instance matrices and colours each frame.
const DUMMY = new THREE.Object3D()
const SCRATCH = new THREE.Color()
const BACK = new THREE.Vector3()

/** One operation from an agent: fired, then decided when it reaches the layer. */
export interface LayerShot {
  /** Index into the agents. */
  readonly agent: number
  readonly allowed: boolean
}

/* ---------- Simulation: agents fire operations at the layer; allowed ones land on chain ---------- */

interface Streak {
  agent: number
  allowed: boolean
  /** 0 free, 1 flying to the layer, 2 falling through to the chain, 3 refused. */
  state: 0 | 1 | 2 | 3
  /** Flight progress, 0..1. */
  k: number
  age: number
  readonly from: THREE.Vector3
  readonly to: THREE.Vector3
  readonly at: THREE.Vector3
  /** Travel direction. */
  readonly dir: THREE.Vector3
}

interface Sim {
  t: number
  ripple: number
  nextBlock: number
  prerolled: boolean
  readonly nextShot: Float64Array
  readonly streaks: ReadonlyArray<Streak>
  /** Per chain tile, how lit it is after a landing (0..1). */
  readonly heat: Float32Array
}

const makeSim = (): Sim => ({
  t: 0,
  ripple: 0,
  nextBlock: 0,
  prerolled: false,
  // Staggered so the agents don't fire together.
  nextShot: Float64Array.from({ length: MAX_AGENTS }, (_, i) => 0.4 + i * 0.55),
  streaks: Array.from({ length: STREAKS }, () => ({
    agent: 0,
    allowed: true,
    state: 0,
    k: 0,
    age: 0,
    from: new THREE.Vector3(),
    to: new THREE.Vector3(),
    at: new THREE.Vector3(),
    dir: new THREE.Vector3()
  })),
  heat: new Float32Array(TILES)
})

const tileX = (col: number) => (col - (COLS - 1) / 2) * (TILE + GAP)
const tileZ = (row: number) => (row - (ROWS - 1) / 2) * (TILE + GAP)
const tileAt = (x: number, z: number) => {
  const col = THREE.MathUtils.clamp(Math.round(x / (TILE + GAP) + (COLS - 1) / 2), 0, COLS - 1)
  const row = THREE.MathUtils.clamp(Math.round(z / (TILE + GAP) + (ROWS - 1) / 2), 0, ROWS - 1)
  return row * COLS + col
}

type LayerMesh = THREE.Mesh<THREE.PlaneGeometry, LayerMaterial>

interface Events {
  readonly onFire?: ((shot: LayerShot) => void) | undefined
  readonly onDecision?: ((shot: LayerShot) => void) | undefined
}

/** Writes where an agent's shot starts into `out`. */
type Origin = (agent: number, out: THREE.Vector3) => void

function fire(sim: Sim, agent: number, origin: Origin, events: Events) {
  const streak = sim.streaks.find((candidate) => candidate.state === 0)
  if (!streak) return
  origin(agent, streak.from)
  const { x: ax, z: az } = streak.from
  streak.agent = agent
  streak.allowed = Math.random() < 0.62
  streak.state = 1
  streak.k = 0
  streak.age = 0
  // Aim at the layer below and inwards of the agent.
  const x = THREE.MathUtils.clamp(ax * 0.4 + (Math.random() - 0.5) * 3, -NAMERA.width / 2 + 1.2, NAMERA.width / 2 - 1.2)
  const z = THREE.MathUtils.clamp(az * 0.3 + (Math.random() - 0.5) * 2.4, -NAMERA.depth / 2 + 1, NAMERA.depth / 2 - 1)
  streak.to.set(x, 0, z)
  streak.dir.subVectors(streak.to, streak.from).normalize()
  streak.at.copy(streak.from)
  events.onFire?.({ agent, allowed: streak.allowed })
}

function step(sim: Sim, layer: LayerMesh | null, agents: number, origin: Origin, dt: number, events: Events) {
  sim.t += dt
  for (let i = 0; i < TILES; i++) sim.heat[i] = (sim.heat[i] ?? 0) * Math.exp(-dt * 1.1)

  // Other traffic on chain: faint blocks light up now and then.
  if (sim.t >= sim.nextBlock) {
    sim.nextBlock = sim.t + 0.12 + Math.random() * 0.2
    const tile = Math.floor(Math.random() * TILES)
    sim.heat[tile] = Math.max(sim.heat[tile] ?? 0, 0.22)
  }

  for (let agent = 0; agent < agents; agent++) {
    if (sim.t < (sim.nextShot[agent] ?? 0)) continue
    sim.nextShot[agent] = sim.t + 2.4 + Math.random() * 2
    fire(sim, agent, origin, events)
  }

  for (const streak of sim.streaks) {
    if (streak.state === 1) {
      streak.k = Math.min(1, streak.k + (SHOT_SPEED * dt) / streak.from.distanceTo(streak.to))
      streak.at.lerpVectors(streak.from, streak.to, streak.k)
      if (streak.k < 1) continue
      layer?.material.uniforms.uRipples.value[sim.ripple]?.set(streak.to.x, streak.to.z, sim.t, streak.allowed ? 0 : 1)
      sim.ripple = (sim.ripple + 1) % RIPPLES
      streak.state = streak.allowed ? 2 : 3
      if (streak.allowed) streak.dir.set(0, -1, 0)
      events.onDecision?.({ agent: streak.agent, allowed: streak.allowed })
    } else if (streak.state === 2) {
      streak.at.y -= SHOT_SPEED * 0.75 * dt
      if (streak.at.y > CHAIN_Y + TILE_H) continue
      sim.heat[tileAt(streak.at.x, streak.at.z)] = 1
      streak.state = 0
    } else if (streak.state === 3) {
      streak.age += dt
      if (streak.age > 0.5) streak.state = 0
    }
  }
}

/* ---------- Pieces ---------- */

interface PlateLabelProps {
  readonly text: string
  readonly x: number
  readonly y: number
  readonly z: number
}

/** A label printed on a plate's front-left corner. */
function PlateLabel({ text, x, y, z }: PlateLabelProps) {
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

/** Ethereum: a plate of blocks that light where allowed operations land. */
function Chain({ sim }: { readonly sim: RefObject<Sim> }) {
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
      instanced.setColorAt(i, SCRATCH.copy(HEAT).multiplyScalar(0.015 + heat * 1.4))
    }
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true
  })

  return (
    <group position-y={CHAIN_Y}>
      <instancedMesh ref={blocks} args={[undefined, undefined, TILES]} frustumCulled={false}>
        <boxGeometry args={[TILE, TILE_H, TILE]} />
        <meshPhysicalMaterial
          color="#07070a"
          metalness={0.5}
          roughness={0.35}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={0.45}
          {...rim(0.1, 2.8)}
        />
      </instancedMesh>
      <instancedMesh ref={glow} args={[undefined, undefined, TILES]} renderOrder={2} frustumCulled={false}>
        <planeGeometry args={[TILE * 0.92, TILE * 0.92]} />
        <meshBasicMaterial transparent depthWrite={false} toneMapped={false} {...ADDITIVE} />
      </instancedMesh>
    </group>
  )
}

interface SceneProps {
  readonly reduce: boolean
  readonly agents: number
  /** The agents' cards on the page; each fires from its bottom centre. */
  readonly origins: RefObject<ReadonlyArray<HTMLElement | null>> | undefined
  /** The element the stack is framed in, if not the whole canvas. */
  readonly stage: RefObject<HTMLElement | null> | undefined
  readonly events: RefObject<Events>
}

function Stack({ agents, events, origins, reduce }: SceneProps) {
  const camera = useThree((state) => state.camera)
  const canvas = useThree((state) => state.gl.domElement)
  const namera = useMemo(() => makeLayerMaterial({ ...NAMERA, tint: TINT, deny: DENY, alpha: 1, grid: 1 }), [])
  const underside = useMemo(
    () => makeLayerMaterial({ ...NAMERA, tint: TINT, deny: DENY, alpha: 0.35, grid: 1 }),
    []
  )
  const texture = useMemo(() => streakTexture(), [])
  const layers = useRef<Array<LayerMesh | null>>([])
  const streaks = useRef<THREE.InstancedMesh>(null)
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
    for (let i = 0; i < STREAKS; i++) streaks.current?.setColorAt(i, SCRATCH.setRGB(0, 0, 0))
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

    const instanced = streaks.current
    if (!instanced) return
    s.streaks.forEach((streak, i) => {
      if (streak.state === 0) {
        DUMMY.scale.setScalar(0)
        SCRATCH.setRGB(0, 0, 0)
      } else {
        // The head leads; the tail trails back along the travel direction.
        const length = streak.state === 3 ? STREAK_LENGTH * (1 - streak.age / 0.5) : STREAK_LENGTH
        BACK.copy(streak.dir).negate()
        DUMMY.quaternion.setFromUnitVectors(UP, BACK)
        DUMMY.position.copy(streak.at).addScaledVector(BACK, length / 2)
        DUMMY.scale.set(1, Math.max(length, 0.001) / STREAK_LENGTH, 1)
        const fadeIn = Math.min(1, streak.k * 6)
        if (streak.state === 1) SCRATCH.copy(FALLING).multiplyScalar(fadeIn * 1.4)
        else if (streak.state === 2) SCRATCH.copy(PASSING).multiplyScalar(1.6)
        else SCRATCH.copy(REFUSED).multiplyScalar(1.8 * (1 - streak.age / 0.5))
      }
      DUMMY.updateMatrix()
      instanced.setMatrixAt(i, DUMMY.matrix)
      instanced.setColorAt(i, SCRATCH)
    })
    instanced.instanceMatrix.needsUpdate = true
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true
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
      <PlateLabel text="NAMERA" x={-NAMERA.width / 2 + 0.5} y={0} z={NAMERA.depth / 2 - 0.45} />

      {/* Ethereum */}
      <Chain sim={sim} />
      <PlateLabel
        text="ETHEREUM"
        x={-(COLS * (TILE + GAP)) / 2 + 0.1}
        y={CHAIN_Y + TILE_H / 2 + 0.02}
        z={(ROWS * (TILE + GAP)) / 2 + 0.25}
      />

      <instancedMesh ref={streaks} args={[undefined, undefined, STREAKS]} renderOrder={3} frustumCulled={false}>
        <cylinderGeometry args={[0.034, 0.034, STREAK_LENGTH, 8, 1, true]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} {...ADDITIVE} />
      </instancedMesh>
    </>
  )
}

function moteGeometry() {
  const positions = new Float32Array(260 * 3)
  for (let i = 0; i < 260; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16
    positions[i * 3 + 1] = -2.5 + Math.random() * 6.5
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  return geometry
}

/** Dust in the light: slow motes for depth. */
function Motes({ reduce }: { readonly reduce: boolean }) {
  const points = useRef<THREE.Points>(null)
  const geometry = useMemo(() => moteGeometry(), [])
  useFrame((_, dt) => {
    if (reduce || !points.current) return
    points.current.rotation.y += dt * 0.015
    points.current.position.y = (points.current.position.y + dt * 0.05) % 0.6
  })
  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial size={0.035} color="#bdb6ff" transparent opacity={0.45} depthWrite={false} {...ADDITIVE} />
    </points>
  )
}

/**
 * Frames the stack in the stage element: the camera backs off until the layer spans most of the canvas width, then a
 * view offset moves the picture down onto the stage. A low camera keeps the stack short enough for the stage.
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
    // The layer spans most of the width; narrow screens let it run nearly edge to edge.
    const aspect = size.width / size.height
    const fitWidth = (NAMERA.width + 1.5) / (perUnit * aspect * (aspect > 1.3 ? 0.7 : 0.96))
    const distance = THREE.MathUtils.clamp(fitWidth, 12, 90)
    camera.position.set(0, STACK_CENTER_Y + distance * 0.3, distance)
    camera.lookAt(0, STACK_CENTER_Y, 0)
    camera.setViewOffset(size.width, size.height, 0, size.height / 2 - (top + height / 2), size.width, size.height)
    camera.updateProjectionMatrix()
  }, [camera, canvas, size, stage])
  return null
}

function Scene(props: SceneProps) {
  return (
    <>
      <color attach="background" args={["#000"]} />
      <Rig stage={props.stage} />
      <Studio tint={TINT} bounce={2} />
      <Motes reduce={props.reduce} />
      <Stack {...props} />
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={0.7} luminanceThreshold={0.45} luminanceSmoothing={0.25} radius={0.7} />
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
  /** Where to frame the layers, if not the whole box: the stack is fitted inside this element. */
  readonly stage?: RefObject<HTMLElement | null>
  /** Called as an agent fires an operation. */
  readonly onFire?: (shot: LayerShot) => void
  /** Called as an operation reaches the permission layer. */
  readonly onDecision?: (shot: LayerShot) => void
}

/**
 * Namera between agents and Ethereum: agents fire operations at the permission layer as light.
 * Allowed ones ripple violet, pass through and light one of Ethereum's blocks below; refused ones
 * stop at the layer in red. Its own canvas for postprocessing; it stops rendering when scrolled out
 * of view. Decorative.
 */
export function LayerHero(
  { agents = MAX_AGENTS, className, onDecision, onFire, origins, reduce, stage, style }: LayerHeroProps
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
        <Scene reduce={still} agents={agents} events={events} origins={origins} stage={stage} />
      </Canvas>
    </div>
  )
}
