import { Float } from "@react-three/drei"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { type CSSProperties, type ReactNode, type RefObject, useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { useMediaQuery } from "usehooks-ts"
import { cn } from "../lib/cn.ts"
import { BlendFunction, Bloom, EffectComposer, Noise, ToneMapping, ToneMappingMode, Vignette } from "./effects.tsx"
import { Glyph, LitGlyph } from "./glyph.tsx"
import { OBJECTS } from "./objects.tsx"
import { markShapes } from "./shapes.tsx"
import { Glow } from "./sprites.tsx"
import { Studio } from "./studio.tsx"

/* ---------- The mark, built like the kit's 3D objects, assembling from its parts ---------- */

/*
 * The same materials as the `mark` object (smoked-glass faces, chrome bevels, a lit dot with a halo) and the same
 * studio, so the hero reads as one of the kit's objects at cover size.
 */
const TINT = OBJECTS.mark.tint
const DEPTH = 0.26
const BEVEL = 0.025

const easeOutExpo = (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k))

interface PartProps {
  readonly from: readonly [number, number, number]
  readonly delay: number
  /** Clock time the assembly starts. */
  readonly start: number
  readonly children: ReactNode
}

/** One part of the mark, flying in from `from` to its place. */
function Part({ children, delay, from, start }: PartProps) {
  const group = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!group.current) return
    const k = easeOutExpo(Math.max(0, (state.clock.elapsedTime - start - delay) / 1.7))
    group.current.position.set(from[0] * (1 - k), from[1] * (1 - k), from[2] * (1 - k))
    group.current.rotation.y = (1 - k) * (from[0] > 0 ? -0.6 : 0.6)
  })
  return <group ref={group}>{children}</group>
}

function MarkParts({ reduce }: { readonly reduce: boolean }) {
  // Each part is its own glyph so it can fly in; shape arrays are memoised so geometry is built once.
  const { bars, comb, dot } = useMemo(() => {
    const shapes = markShapes()
    return {
      comb: [shapes.main],
      bars: shapes.bars.slice(0, 3).map((bar) => [bar]),
      dot: shapes.bars.slice(3)
    }
  }, [])
  // Under reduced motion the parts start assembled.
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
    // The objects' rest pose, turned a little more and following the pointer.
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, -0.4 + px * 0.18, 3, dt)
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, 0.2 + py * 0.08, 3, dt)
  })
  return (
    <group ref={group} scale={1.8}>
      <Part from={[0, 0, -2.4]} delay={0} start={start}>
        <Glyph shapes={comb} tint={TINT} glow={1.6} depth={DEPTH} bevel={BEVEL} center={false} />
      </Part>
      {bars.map((bar, i) => (
        <Part key={bar[0]?.uuid ?? i} from={[-2.2, 0, 0.4]} delay={0.35 + i * 0.12} start={start}>
          <Glyph shapes={bar} tint={TINT} glow={1.6} depth={DEPTH} bevel={BEVEL} center={false} />
        </Part>
      ))}
      <Part from={[1.8, 0, 0.3]} delay={0.85} start={start}>
        <LitGlyph shapes={dot} tint={TINT} intensity={3.4} depth={DEPTH} bevel={BEVEL} center={false} />
        <Glow tint={TINT} size={0.9} opacity={0.6} position={[0.54, 0, 0.14]} />
      </Part>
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
      <Rig />
      <Studio tint={TINT} />
      <Float speed={reduce ? 0 : 0.9} rotationIntensity={0.12} floatIntensity={0.4} floatingRange={[-0.06, 0.06]}>
        <MarkParts reduce={reduce} />
      </Float>
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.6} luminanceSmoothing={0.2} radius={0.6} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.3} darkness={0.5} />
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

export interface MarkHeroProps {
  /** Size and place it; the canvas fills this box. */
  readonly className?: string
  readonly style?: CSSProperties
  /** Start assembled and hold still. Defaults to the reduced-motion preference. */
  readonly reduce?: boolean
}

/**
 * The cover render: the Namera mark built like the kit's 3D objects (smoked glass, chrome, a lit dot), assembling
 * from its parts in the house studio. Its own canvas (not a shared `<Stage>` view) so it can run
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
