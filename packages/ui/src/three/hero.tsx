import { Environment, Float, Lightformer, MeshReflectorMaterial } from "@react-three/drei"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { type CSSProperties, type RefObject, useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { useMediaQuery } from "usehooks-ts"
import { cn } from "../lib/cn.ts"
import {
  BlendFunction,
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  ToneMapping,
  ToneMappingMode,
  Vignette
} from "./effects.tsx"
import { rim } from "./materials.tsx"
import { markShapes } from "./shapes.tsx"
import { ADDITIVE, Glow } from "./sprites.tsx"
import { rays } from "./textures.tsx"

const TINT = "#9d8cff"
const RAY_TINT = new THREE.Color(TINT).lerp(new THREE.Color("#ffffff"), 0.35)

/* ---------- The mark, as five faceted obsidian slabs that assemble ---------- */

function useSlab(shape: THREE.Shape, depth: number) {
  return useMemo(() => {
    const geometry = new THREE.ExtrudeGeometry([shape], {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.03,
      bevelSegments: 1,
      curveSegments: 8
    })
    geometry.translate(0, 0, -depth / 2)
    // Face UVs span the whole mark (1 unit tall, ~1.21 wide) so the ray texture reads as one light.
    const uv = geometry.getAttribute("uv")
    const position = geometry.getAttribute("position")
    for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / 1.3 + 0.5, position.getY(i) + 0.5)
    return geometry
  }, [shape, depth])
}

function Obsidian() {
  return (
    <meshPhysicalMaterial
      color="#0b0b0f"
      metalness={0.8}
      roughness={0.12}
      clearcoat={1}
      clearcoatRoughness={0.03}
      emissive={RAY_TINT}
      emissiveMap={rays()}
      emissiveIntensity={0.22}
      envMapIntensity={1.6}
      {...rim(0.16, 3)}
    />
  )
}

const easeOutExpo = (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k))

interface SlabProps {
  readonly shape: THREE.Shape
  readonly from: readonly [number, number, number]
  readonly delay: number
  /** Clock time the assembly starts. */
  readonly start: number
  readonly lit?: boolean
}

function Slab({ delay, from, lit = false, shape, start }: SlabProps) {
  const geometry = useSlab(shape, 0.42)
  const mesh = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (!mesh.current) return
    const k = easeOutExpo(Math.max(0, (state.clock.elapsedTime - start - delay) / 1.7))
    mesh.current.position.set(from[0] * (1 - k), from[1] * (1 - k), from[2] * (1 - k))
    mesh.current.rotation.y = (1 - k) * (from[0] > 0 ? -0.6 : 0.6)
  })
  return (
    <mesh ref={mesh} geometry={geometry}>
      {lit ?
        <meshStandardMaterial color="#000" emissive={TINT} emissiveIntensity={2.6} toneMapped={false} /> :
        <Obsidian />}
    </mesh>
  )
}

function MarkSlabs({ reduce }: { readonly reduce: boolean }) {
  const { bars, main } = useMemo(() => markShapes(), [])
  // Under reduced motion the slabs start assembled.
  const start = reduce ? -10 : 0.15
  const group = useRef<THREE.Group>(null)
  const pointer = useRef<readonly [number, number]>([0, 0])
  useEffect(() => {
    if (reduce) return
    const move = (e: PointerEvent) => {
      pointer.current = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]
    }
    addEventListener("pointermove", move, { passive: true })
    return () => removeEventListener("pointermove", move)
  }, [reduce])
  useFrame((_, dt) => {
    if (!group.current) return
    const [px, py] = pointer.current
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, -0.42 + px * 0.22, 3, dt)
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, 0.2 + py * 0.1, 3, dt)
  })
  const [, , , dot] = bars
  return (
    <group ref={group} scale={1.55}>
      <Slab shape={main} from={[0, 0, -2.4]} delay={0} start={start} />
      {bars.slice(0, 3).map((bar, i) => (
        <Slab key={bar.uuid} shape={bar} from={[-2.2, 0, 0.4]} delay={0.35 + i * 0.12} start={start} />
      ))}
      {dot && <Slab shape={dot} from={[1.8, 0, 0.3]} delay={0.85} lit start={start} />}
      <pointLight position={[0.54, 0, 0.5]} color={TINT} intensity={2.5} distance={2.5} />
    </group>
  )
}

/* ---------- Light: a soft beam from above and its pool on the floor ---------- */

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
    float facing = pow(abs(dot(vN, vV)), 2.2);
    float fall = smoothstep(0.0, 0.85, vY) * (1.0 - smoothstep(0.92, 1.0, vY));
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
        uniforms: { uColor: { value: new THREE.Color("#c9c4ff") }, uA: { value: 0.16 } },
        ...ADDITIVE
      }),
    []
  )
  return (
    <mesh position={[0, 2.1, -0.4]} rotation-z={0.05} material={material}>
      <cylinderGeometry args={[0.35, 2.4, 7.5, 96, 1, true]} />
    </mesh>
  )
}

function Floor() {
  return (
    <group position-y={-1.3}>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[40, 40]} />
        <MeshReflectorMaterial
          blur={[220, 60]}
          resolution={1024}
          mixBlur={1}
          mixStrength={70}
          roughness={1}
          color="#050506"
          metalness={0.6}
          mirror={0.85}
        />
      </mesh>
      <Glow tint={TINT} size={6} opacity={0.18} rotation-x={-Math.PI / 2} position-y={0.01} />
      <Glow tint="#ffffff" size={3} opacity={0.08} rotation-x={-Math.PI / 2} position-y={0.012} />
    </group>
  )
}

/** Wide frames put the mark right of centre, leaving room for copy on the left. */
function Rig() {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  useEffect(() => {
    const wide = size.width / size.height > 1.15
    camera.position.set(wide ? -1.35 : 0, wide ? 0.6 : 0.3, wide ? 9.2 : 11)
    camera.lookAt(wide ? -1.35 : 0, wide ? 0.05 : -1.25, 0)
  }, [camera, size])
  return null
}

function Scene({ reduce }: { readonly reduce: boolean }) {
  return (
    <>
      <color attach="background" args={["#000"]} />
      <fog attach="fog" args={["#000", 9, 22]} />
      <Rig />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={5} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={2.4} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[0.6, 8, 1]} />
        <Lightformer
          form="rect"
          color="#bfd8ff"
          intensity={1.6}
          position={[6, 0.5, 1]}
          rotation-y={-Math.PI / 2}
          scale={[0.4, 8, 1]}
        />
        <Lightformer
          form="rect"
          color={TINT}
          intensity={2}
          position={[0, -4, 3]}
          rotation-x={-Math.PI / 2}
          scale={[8, 2, 1]}
        />
        <Lightformer form="rect" intensity={0.5} position={[0, 1, 8]} scale={[8, 4, 1]} />
        <Lightformer form="ring" intensity={1.5} position={[3, 3, 6]} scale={1} />
      </Environment>
      <spotLight position={[0.2, 7, 0.5]} angle={0.32} penumbra={1} intensity={22} color="#e4e0ff" distance={14} />
      <Beam />
      <Float speed={reduce ? 0 : 1.1} rotationIntensity={0.18} floatIntensity={0.5} floatingRange={[-0.08, 0.08]}>
        <MarkSlabs reduce={reduce} />
      </Float>
      <Floor />
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.62} luminanceSmoothing={0.2} radius={0.72} />
        <ChromaticAberration
          offset={[0.0005, 0.0004]}
          radialModulation
          modulationOffset={0.4}
          blendFunction={BlendFunction.NORMAL}
        />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.22} darkness={0.72} />
        <Noise opacity={0.045} premultiply blendFunction={BlendFunction.ADD} />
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

export interface MarkHeroProps {
  /** Size and place it; the canvas fills this box. */
  readonly className?: string
  readonly style?: CSSProperties
  /** Start assembled and hold still. Defaults to the reduced-motion preference. */
  readonly reduce?: boolean
}

/**
 * The cover render: the Namera mark as faceted obsidian slabs that assemble under a soft beam,
 * over a reflective floor. Its own canvas (not a shared `<Stage>` view) so it can run
 * postprocessing. It stops rendering when scrolled out of view. Decorative.
 */
export function MarkHero({ className, reduce, style }: MarkHeroProps) {
  const prefersReduced = useMediaQuery("(prefers-reduced-motion: reduce)")
  const holder = useRef<HTMLDivElement>(null)
  const visible = useInView(holder)
  return (
    <div ref={holder} data-slot="mark-hero" aria-hidden="true" className={cn("relative", className)} style={style}>
      <Canvas
        dpr={[1, 2]}
        frameloop={visible ? "always" : "never"}
        camera={{ fov: 30, position: [0, 0.4, 9], near: 0.1, far: 60 }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <Scene reduce={reduce ?? prefersReduced} />
      </Canvas>
    </div>
  )
}
