import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { type CSSProperties, type RefObject, useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { useMediaQuery } from "usehooks-ts"
import { cn } from "../lib/cn.ts"
import { BlendFunction, Bloom, EffectComposer, Noise, ToneMapping, ToneMappingMode, Vignette } from "./effects.tsx"
import { rim } from "./materials.tsx"
import { markShapes, squircle } from "./shapes.tsx"
import { ADDITIVE, Glow } from "./sprites.tsx"
import { Studio } from "./studio.tsx"

const TINT = "#9d8cff"
const DENY = "#ff5a5f"
/** The layer: a glass sheet at y = 0, LAYER_W wide and LAYER_D deep. */
const LAYER_W = 12
const LAYER_D = 8
/** Top of the wallet, under the layer. */
const WALLET_Y = -1.9
/** The wallet sits back from the layer's front edge so it always reads as under the glass. */
const WALLET_Z = -0.9
const SPAWN_Y = 3.6
const STREAKS = 36
const RIPPLES = 16

/* ---------- The layer: rounded glass with a lit rim, a fine grid, a scan and impact ripples ---------- */

const LAYER_VERT = /* glsl */ `
  varying vec2 vP;
  void main() {
    vP = vec2(position.x, -position.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const LAYER_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uA;
  uniform vec2 uSize;
  uniform vec3 uTint;
  uniform vec3 uDeny;
  uniform vec4 uRipples[${RIPPLES}];
  varying vec2 vP;
  float sdRound(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main() {
    float d = sdRound(vP, uSize * 0.5, 0.7);
    if (d > 0.03) discard;
    float edge = exp(-abs(d) * 30.0);
    float inner = smoothstep(0.0, -1.4, d);
    vec2 gp = vP * 1.6;
    vec2 g = abs(fract(gp - 0.5) - 0.5) / fwidth(gp);
    float grid = (1.0 - min(min(g.x, g.y), 1.0)) * inner;
    vec3 white = mix(uTint, vec3(1.0), 0.55);
    vec3 col = uTint * (0.045 * inner + grid * 0.05) + white * edge * 0.75;
    float sweep = mod(uTime * 1.6, 26.0) - 13.0;
    col += white * exp(-pow((vP.x + vP.y * 0.4 - sweep) * 0.8, 2.0)) * (0.05 * inner + grid * 0.25 + edge * 0.6);
    for (int i = 0; i < ${RIPPLES}; i++) {
      vec4 r = uRipples[i];
      float age = uTime - r.z;
      if (age < 0.0 || age > 1.8) continue;
      float dist = length(vP - r.xy);
      float fade = 1.0 - age / 1.8;
      float ring = exp(-pow((dist - age * 2.2) * 6.0, 2.0)) * fade * fade;
      float hot = exp(-dist * dist * 14.0) * exp(-age * 6.0);
      vec3 c = r.w > 0.5 ? uDeny : white;
      col += c * (ring * (0.35 + grid * 2.5) + hot * 0.8) * (0.35 + 0.65 * inner);
    }
    col *= mix(0.4, 1.0, smoothstep(-3.4, 2.2, vP.y));
    gl_FragColor = vec4(col * uA, 1.0);
  }
`

type LayerUniforms = {
  readonly [uniform: string]: THREE.IUniform
  readonly uTime: THREE.IUniform<number>
  readonly uRipples: THREE.IUniform<Array<THREE.Vector4>>
}

type LayerMaterial = THREE.ShaderMaterial & { uniforms: LayerUniforms }

function makeLayerMaterial(alpha: number): LayerMaterial {
  const uniforms: LayerUniforms = {
    uTime: { value: 0 },
    uA: { value: alpha },
    uSize: { value: new THREE.Vector2(LAYER_W, LAYER_D) },
    uTint: { value: new THREE.Color(TINT) },
    uDeny: { value: new THREE.Color(DENY) },
    uRipples: { value: Array.from({ length: RIPPLES }, () => new THREE.Vector4(0, 0, -100, 0)) }
  }
  const material = new THREE.ShaderMaterial({
    vertexShader: LAYER_VERT,
    fragmentShader: LAYER_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    ...ADDITIVE
  })
  return Object.assign(material, { uniforms })
}

/* ---------- Light falling onto the layer ---------- */

const BEAM_VERT = /* glsl */ `
  varying float vY; varying vec3 vN; varying vec3 vV;
  void main() {
    vY = uv.y;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`
const BEAM_FRAG = /* glsl */ `
  uniform vec3 uColor; uniform float uA;
  varying float vY; varying vec3 vN; varying vec3 vV;
  void main() {
    float facing = pow(abs(dot(vN, vV)), 2.0);
    float fall = smoothstep(0.0, 0.45, vY) * (1.0 - smoothstep(0.5, 0.95, vY));
    gl_FragColor = vec4(uColor * facing * fall * uA, 1.0);
  }
`

function Beam() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: BEAM_VERT,
        fragmentShader: BEAM_FRAG,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        uniforms: { uColor: { value: new THREE.Color("#c9c4ff") }, uA: { value: 0.08 } },
        ...ADDITIVE
      }),
    []
  )
  return (
    <mesh position={[0.4, 3.4, -0.6]} rotation-z={-0.08} material={material}>
      <cylinderGeometry args={[0.5, 5.2, 6.8, 96, 1, true]} />
    </mesh>
  )
}

/* ---------- The wallet: a smoked slab with the mark inlaid, lighting up as requests land ---------- */

function Wallet({ pulse }: { readonly pulse: RefObject<number> }) {
  const slab = useMemo(() => {
    const geometry = new THREE.ExtrudeGeometry(squircle(2.5, 4.2), {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 10,
      curveSegments: 120
    })
    geometry.translate(0, 0, -0.36 - 0.12)
    return geometry
  }, [])
  const mark = useMemo(() => {
    const { bars, main } = markShapes()
    const geometry = new THREE.ExtrudeGeometry([main, ...bars], { depth: 0.05, bevelEnabled: false })
    return geometry
  }, [])
  const inlay = useRef<THREE.MeshStandardMaterial>(null)
  const halo = useRef<THREE.Mesh>(null)
  useFrame(() => {
    const p = pulse.current
    if (inlay.current) inlay.current.emissiveIntensity = 1.1 + p * 3.2
    if (halo.current) (halo.current.material as THREE.MeshBasicMaterial).opacity = 0.16 + p * 0.38
  })
  return (
    <group position={[0, WALLET_Y, WALLET_Z]} rotation-x={-Math.PI / 2}>
      <mesh geometry={slab}>
        <meshPhysicalMaterial
          color="#0d0d12"
          metalness={0.7}
          roughness={0.22}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={1.4}
          {...rim(0.3, 2.6)}
        />
      </mesh>
      <mesh geometry={mark} scale={0.95} position-z={0.001}>
        <meshStandardMaterial ref={inlay} color="#000" emissive={TINT} emissiveIntensity={1.1} toneMapped={false} />
      </mesh>
      <Glow ref={halo} tint={TINT} size={5.2} opacity={0.16} position-z={0.02} />
    </group>
  )
}

/* ---------- Requests: light streaks that fall onto the layer ---------- */

interface Streak {
  x: number
  y: number
  z: number
  /** Where it crossed the layer, for the bend towards the wallet. */
  x0: number
  z0: number
  speed: number
  allowed: boolean
  /** 0 free, 1 falling, 2 passing through, 3 refused. */
  state: 0 | 1 | 2 | 3
  /** Seconds since it was refused. */
  age: number
}

function streakTexture() {
  const canvas = document.createElement("canvas")
  canvas.width = 8
  canvas.height = 128
  const g = canvas.getContext("2d")
  if (g !== null) {
    const grd = g.createLinearGradient(0, 0, 0, 128)
    grd.addColorStop(0, "rgba(255,255,255,0)")
    grd.addColorStop(0.85, "rgba(255,255,255,0.55)")
    grd.addColorStop(1, "rgba(255,255,255,1)")
    g.fillStyle = grd
    g.fillRect(0, 0, 8, 128)
  }
  return new THREE.CanvasTexture(canvas)
}

const easeInOut = (k: number) => k * k * (3 - 2 * k)
const FALLING = new THREE.Color("#d9d4ff")
const PASSING = new THREE.Color(TINT).lerp(new THREE.Color("#ffffff"), 0.3)
const REFUSED = new THREE.Color(DENY)
// Scratch objects for writing instance matrices and colours each frame.
const DUMMY = new THREE.Object3D()
const SCRATCH = new THREE.Color()

export type LayerDecision = "allowed" | "refused"

interface SceneProps {
  readonly reduce: boolean
  readonly onDecision: RefObject<((decision: LayerDecision) => void) | undefined>
}

interface Sim {
  t: number
  nextSpawn: number
  ripple: number
  prerolled: boolean
  readonly streaks: ReadonlyArray<Streak>
}

const makeSim = (): Sim => ({
  t: 0,
  nextSpawn: 0.2,
  ripple: 0,
  prerolled: false,
  streaks: Array.from({ length: STREAKS }, () => ({
    x: 0,
    y: 0,
    z: 0,
    x0: 0,
    z0: 0,
    speed: 0,
    allowed: true,
    state: 0,
    age: 0
  }))
})

type LayerMesh = THREE.Mesh<THREE.PlaneGeometry, LayerMaterial>

function Requests({ onDecision, reduce }: SceneProps) {
  const top = useMemo(() => makeLayerMaterial(1), [])
  const under = useMemo(() => makeLayerMaterial(0.35), [])
  const texture = useMemo(() => streakTexture(), [])
  const layers = useRef<Array<LayerMesh | null>>([])
  const mesh = useRef<THREE.InstancedMesh>(null)
  const pulse = useRef(0)
  const sim = useRef(makeSim())

  useEffect(() => {
    const instanced = mesh.current
    if (!instanced) return
    for (let i = 0; i < STREAKS; i++) instanced.setColorAt(i, SCRATCH.setRGB(0, 0, 0))
  }, [])

  const ripple = (x: number, z: number, t: number, refused: boolean) => {
    const s = sim.current
    for (const layer of layers.current) layer?.material.uniforms.uRipples.value[s.ripple]?.set(x, z, t, refused ? 1 : 0)
    s.ripple = (s.ripple + 1) % RIPPLES
  }

  const step = (dt: number, emit: boolean) => {
    const s = sim.current
    s.t += dt
    pulse.current *= Math.exp(-dt * 2.6)
    if (s.t >= s.nextSpawn) {
      s.nextSpawn = s.t + 0.32 + Math.random() * 0.3
      const free = s.streaks.find((streak) => streak.state === 0)
      if (free) {
        Object.assign(free, {
          x: (Math.random() - 0.5) * (LAYER_W - 2.4),
          z: (Math.random() - 0.5) * (LAYER_D - 1.8),
          y: SPAWN_Y,
          speed: 3.2 + Math.random() * 1.4,
          allowed: Math.random() < 0.6,
          state: 1,
          age: 0
        })
      }
    }
    for (const streak of s.streaks) {
      if (streak.state === 1) {
        streak.y -= streak.speed * dt
        if (streak.y <= 0) {
          streak.y = 0
          streak.x0 = streak.x
          streak.z0 = streak.z
          ripple(streak.x, streak.z, s.t, !streak.allowed)
          streak.state = streak.allowed ? 2 : 3
          if (emit) onDecision.current?.(streak.allowed ? "allowed" : "refused")
        }
      } else if (streak.state === 2) {
        streak.y -= streak.speed * 0.7 * dt
        const k = easeInOut(Math.min(1, streak.y / WALLET_Y))
        streak.x = streak.x0 * (1 - k)
        streak.z = streak.z0 + (WALLET_Z - streak.z0) * k
        if (streak.y <= WALLET_Y + 0.05) {
          streak.state = 0
          pulse.current = Math.min(1, pulse.current + 0.55)
        }
      } else if (streak.state === 3) {
        streak.age += dt
        if (streak.age > 0.5) streak.state = 0
      }
    }
  }

  useFrame((_, delta) => {
    const s = sim.current
    if (reduce) {
      if (s.prerolled) return
      // Reduced motion: settle a few seconds of traffic once, then hold that frame.
      for (let i = 0; i < 260; i++) step(1 / 60, false)
      s.prerolled = true
    } else {
      step(Math.min(delta, 1 / 20), true)
    }
    for (const layer of layers.current) if (layer) layer.material.uniforms.uTime.value = s.t
    const instanced = mesh.current
    if (!instanced) return
    s.streaks.forEach((streak, i) => {
      if (streak.state === 0) {
        DUMMY.scale.setScalar(0)
        SCRATCH.setRGB(0, 0, 0)
      } else {
        // The streak's head sits at its position; it leans along the bend while passing through.
        const lean = streak.state === 2 ? Math.atan2(streak.x0, -WALLET_Y) * 0.6 : 0
        const length = streak.state === 3 ? 0.9 * (1 - streak.age / 0.5) : 0.9
        DUMMY.position.set(streak.x, streak.y + length / 2, streak.z)
        DUMMY.rotation.set(0, 0, lean)
        DUMMY.scale.set(1, Math.max(length, 0.001) / 0.9, 1)
        const fadeIn = Math.min(1, (SPAWN_Y - streak.y) / 1.2)
        if (streak.state === 1) SCRATCH.copy(FALLING).multiplyScalar(fadeIn * 1.3)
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
      <mesh
        ref={(layer: LayerMesh | null) => {
          layers.current[0] = layer
        }}
        rotation-x={-Math.PI / 2}
        material={top}
        renderOrder={2}
      >
        <planeGeometry args={[LAYER_W, LAYER_D]} />
      </mesh>
      <mesh
        ref={(layer: LayerMesh | null) => {
          layers.current[1] = layer
        }}
        rotation-x={-Math.PI / 2}
        position-y={-0.14}
        material={under}
        renderOrder={1}
      >
        <planeGeometry args={[LAYER_W, LAYER_D]} />
      </mesh>
      <instancedMesh ref={mesh} args={[undefined, undefined, STREAKS]} renderOrder={3} frustumCulled={false}>
        <planeGeometry args={[0.045, 0.9]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} {...ADDITIVE} />
      </instancedMesh>
      <Wallet pulse={pulse} />
    </>
  )
}

function moteGeometry() {
  const positions = new Float32Array(260 * 3)
  for (let i = 0; i < 260; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16
    positions[i * 3 + 1] = -2 + Math.random() * 6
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
      <pointsMaterial size={0.035} color="#bdb6ff" transparent opacity={0.5} depthWrite={false} {...ADDITIVE} />
    </points>
  )
}

/** Frames the layer wide on desktop and pulls back on narrow screens. */
function Rig() {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  useEffect(() => {
    const aspect = size.width / size.height
    const distance = THREE.MathUtils.clamp(13.6 / (2 * Math.tan(THREE.MathUtils.degToRad(15)) * aspect), 10.5, 17)
    camera.position.set(0, distance * 0.58, distance)
    camera.lookAt(0, aspect > 1.6 ? -0.55 : 0, 0)
  }, [camera, size])
  return null
}

function Scene(props: SceneProps) {
  return (
    <>
      <color attach="background" args={["#000"]} />
      <Rig />
      <Studio tint={TINT} bounce={2} />
      <Beam />
      <Motes reduce={props.reduce} />
      <Requests {...props} />
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={1.05} luminanceThreshold={0.35} luminanceSmoothing={0.25} radius={0.7} />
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
  /** Called as each request reaches the layer. */
  readonly onDecision?: (decision: LayerDecision) => void
}

/**
 * The permission layer: a glass sheet over a wallet. Requests fall onto it as light; allowed ones
 * ripple violet and pass through to light the wallet, refused ones stop at the layer in red. Its
 * own canvas for postprocessing; it stops rendering when scrolled out of view. Decorative.
 */
export function LayerHero({ className, onDecision, reduce, style }: LayerHeroProps) {
  const prefersReduced = useMediaQuery("(prefers-reduced-motion: reduce)")
  const still = reduce ?? prefersReduced
  const holder = useRef<HTMLDivElement>(null)
  const visible = useInView(holder)
  const decision = useRef(onDecision)
  useEffect(() => {
    decision.current = onDecision
  }, [onDecision])
  return (
    <div ref={holder} data-slot="layer-hero" aria-hidden="true" className={cn("relative", className)} style={style}>
      <Canvas
        dpr={[1, 2]}
        frameloop={!visible ? "never" : still ? "demand" : "always"}
        camera={{ fov: 30, position: [0, 4, 10.5], near: 0.1, far: 60 }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <Scene reduce={still} onDecision={decision} />
      </Canvas>
    </div>
  )
}
