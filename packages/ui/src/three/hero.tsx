import { Environment, Float, Lightformer } from "@react-three/drei"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { type CSSProperties, type RefObject, useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { useMediaQuery } from "usehooks-ts"
import { cn } from "../lib/cn.ts"
import { BlendFunction, EffectComposer, Noise, ToneMapping, ToneMappingMode, Vignette } from "./effects.tsx"
import { markShapes } from "./shapes.tsx"
import { Glow } from "./sprites.tsx"
import { brushed } from "./textures.tsx"

/* ---------- The mark, as five slabs of satin black and brushed metal that assemble ---------- */

/* Greyscale studio light, no colour cast, no glow: the object reads by its faces and edges, as a product shot. */

function useSlab(shape: THREE.Shape, depth: number) {
  return useMemo(() => {
    const geometry = new THREE.ExtrudeGeometry([shape], {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.045,
      bevelSegments: 4,
      curveSegments: 8
    })
    geometry.translate(0, 0, -depth / 2)
    // Face UVs span the whole mark (1 unit tall, ~1.21 wide) so the brushed grain runs across it as one surface.
    const uv = geometry.getAttribute("uv")
    const position = geometry.getAttribute("position")
    for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / 1.3 + 0.5, position.getY(i) + 0.5)
    return geometry
  }, [shape, depth])
}

/** Satin black: the comb. Broad soft highlights, no mirror. */
function Satin() {
  return (
    <meshPhysicalMaterial
      color="#2a2b30"
      metalness={0.35}
      roughness={0.42}
      clearcoat={0.5}
      clearcoatRoughness={0.3}
      envMapIntensity={1.3}
    />
  )
}

/** Brushed metal: the bars, darker; the dot, a lighter steel so the eye lands on it. */
function Brushed({ light = false }: { readonly light?: boolean }) {
  return (
    <meshPhysicalMaterial
      color={light ? "#a4a7ae" : "#4a4d54"}
      metalness={light ? 0.92 : 0.6}
      roughness={0.34}
      roughnessMap={brushed()}
      envMapIntensity={light ? 1.2 : 1.6}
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
  readonly finish: "satin" | "brushed" | "steel"
}

function Slab({ delay, finish, from, shape, start }: SlabProps) {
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
      {finish === "satin" ? <Satin /> : <Brushed light={finish === "steel"} />}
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
    // A three-quarter view from slightly above, turning a little with the pointer.
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, -0.62 + px * 0.18, 3, dt)
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, 0.34 + py * 0.08, 3, dt)
  })
  const [, , , dot] = bars
  return (
    <group ref={group} scale={1.9}>
      <Slab shape={main} finish="satin" from={[0, 0, -2.4]} delay={0} start={start} />
      {bars.slice(0, 3).map((bar, i) => (
        <Slab
          key={bar.uuid}
          shape={bar}
          finish="brushed"
          from={[-2.2, 0, 0.4]}
          delay={0.35 + i * 0.12}
          start={start}
        />
      ))}
      {dot && <Slab shape={dot} finish="steel" from={[1.8, 0, 0.3]} delay={0.85} start={start} />}
    </group>
  )
}

/** Wide frames put the mark right of centre, leaving room for copy on the left. */
function Rig() {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  useEffect(() => {
    const wide = size.width / size.height > 1.15
    camera.position.set(wide ? -1.35 : 0, 0.4, wide ? 9.2 : 10.5)
    camera.lookAt(wide ? -1.35 : 0, 0, 0)
  }, [camera, size])
  return null
}

function Scene({ reduce }: { readonly reduce: boolean }) {
  return (
    <>
      <color attach="background" args={["#000"]} />
      {/* The backdrop: a broad, faint wash of light up and to the right of the mark, as on a studio sweep. */}
      <Glow tint="#ffffff" size={16} opacity={0.06} position={[1.2, 1, -8]} />
      <Rig />
      <Environment resolution={256} frames={1}>
        {/* A large softbox up and to the right, a thin strip behind on the left for the edges, a dim fill. */}
        <Lightformer form="rect" intensity={10} position={[4, 5, 3]} rotation-y={-Math.PI / 5} scale={[7, 5, 1]} />
        <Lightformer
          form="rect"
          intensity={6}
          position={[-6, 1.5, -2]}
          rotation-y={Math.PI / 2.4}
          scale={[0.5, 9, 1]}
        />
        <Lightformer form="rect" intensity={1.2} position={[0, -2, 8]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2.5} position={[-3, 2, 6]} scale={[4, 4, 1]} />
      </Environment>
      <directionalLight position={[5, 6, 4]} intensity={2.4} />
      <directionalLight position={[-4, 2, 6]} intensity={0.7} />
      <ambientLight intensity={0.15} />
      <Float speed={reduce ? 0 : 0.9} rotationIntensity={0.12} floatIntensity={0.4} floatingRange={[-0.06, 0.06]}>
        <MarkSlabs reduce={reduce} />
      </Float>
      <EffectComposer multisampling={4}>
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.3} darkness={0.45} />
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
 * The cover render: the Namera mark as slabs of satin black and brushed metal that assemble in greyscale studio
 * light. Its own canvas (not a shared `<Stage>` view) so it can run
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
