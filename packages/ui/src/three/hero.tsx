import { Environment, Float, Lightformer } from "@react-three/drei"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { type CSSProperties, type ReactNode, type RefObject, useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { useMediaQuery } from "usehooks-ts"
import { cn } from "../lib/cn.ts"
import { BlendFunction, EffectComposer, Noise, ToneMapping, ToneMappingMode } from "./effects.tsx"
import { markShapes } from "./shapes.tsx"
import { brushed, knurl, perforated, sandblast } from "./textures.tsx"

/* ---------- The mark as machined blocks, assembling from its parts ---------- */

/*
 * Like a premium product render on charcoal: thick blocks with soft rounded edges, near-black satin, each part in its
 * own finish (sandblast, perforated mesh, brushed, knurled), the dot in lighter brushed steel. Greyscale studio light,
 * no glow. The canvas is transparent: the hero section paints the charcoal ground behind it.
 */
const DEPTH = 0.34
const BEVEL = 0.055

type Finish = "sandblast" | "perforated" | "brushed" | "knurl" | "steel"

function FinishMaterial({ finish }: { readonly finish: Finish }) {
  switch (finish) {
    case "sandblast":
      return (
        <meshPhysicalMaterial
          color="#3a3a3f"
          metalness={0.25}
          roughness={0.62}
          roughnessMap={sandblast()}
          bumpMap={sandblast()}
          bumpScale={0.6}
          clearcoat={0.25}
          clearcoatRoughness={0.4}
          envMapIntensity={1.1}
        />
      )
    case "perforated":
      return (
        <meshPhysicalMaterial
          color="#35353a"
          metalness={0.55}
          roughness={0.45}
          roughnessMap={perforated()}
          bumpMap={perforated()}
          bumpScale={2.4}
          envMapIntensity={1.2}
        />
      )
    case "knurl":
      return (
        <meshPhysicalMaterial
          color="#35353a"
          metalness={0.6}
          roughness={0.42}
          bumpMap={knurl()}
          bumpScale={1.4}
          envMapIntensity={1.2}
        />
      )
    case "brushed":
    case "steel":
      return (
        <meshPhysicalMaterial
          color={finish === "steel" ? "#9a9da3" : "#4a4b50"}
          metalness={finish === "steel" ? 0.95 : 0.6}
          roughness={0.34}
          roughnessMap={brushed()}
          bumpMap={brushed()}
          bumpScale={0.3}
          anisotropy={0.8}
          envMapIntensity={1.3}
        />
      )
  }
}

/** One piece of the mark as a thick block with soft rounded edges. */
function Block({ finish, shape }: { readonly finish: Finish; readonly shape: THREE.Shape }) {
  const geometry = useMemo(() => {
    const block = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL * 0.9,
      bevelSegments: 10,
      curveSegments: 12
    })
    block.translate(0, 0, -DEPTH / 2)
    return block
  }, [shape])
  return (
    <mesh geometry={geometry}>
      <FinishMaterial finish={finish} />
    </mesh>
  )
}

const BAR_FINISHES: ReadonlyArray<Finish> = ["perforated", "brushed", "knurl"]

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
  // Each part is its own block so it can fly in; shapes are memoised so geometry is built once.
  const { bars, comb, dot } = useMemo(() => {
    const shapes = markShapes()
    return { comb: shapes.main, bars: shapes.bars.slice(0, 3), dot: shapes.bars[3] }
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
        <Block shape={comb} finish="sandblast" />
      </Part>
      {bars.map((bar, i) => (
        <Part key={bar.uuid} from={[-2.2, 0, 0.4]} delay={0.35 + i * 0.12} start={start}>
          <Block shape={bar} finish={BAR_FINISHES[i] ?? "brushed"} />
        </Part>
      ))}
      {dot && (
        <Part from={[1.8, 0, 0.3]} delay={0.85} start={start}>
          <Block shape={dot} finish="steel" />
        </Part>
      )}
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

/** Greyscale studio: a broad softbox up and to the right (where the hero's light falls), a rim strip on the left,
    a soft top light and a dim fill, like a product shot on a charcoal sweep. */
function Light() {
  return (
    <Environment resolution={256} frames={1}>
      {/* The faces mirror the front left at this pose: a large soft panel there gives them their sheen. */}
      <Lightformer form="rect" intensity={2.2} position={[-6, 3, 6]} scale={[7, 6, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.6} position={[-6, -2, 6]} scale={[7, 3, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={4} position={[5, 5, 4]} scale={[7, 5, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={2.4} position={[-6, 1, -1]} scale={[0.6, 9, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.2} position={[0, 7, 1]} scale={[8, 2, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.1} position={[0, -1, 8]} scale={[10, 4, 1]} target={[0, 0, 0]} />
    </Environment>
  )
}

function Scene({ reduce }: { readonly reduce: boolean }) {
  return (
    <>
      <Rig />
      <Light />
      <directionalLight position={[4, 5, 4]} intensity={1.6} />
      <directionalLight position={[-4, 2, 5]} intensity={0.9} />
      <hemisphereLight args={["#ffffff", "#000000", 0.35]} />
      <Float speed={reduce ? 0 : 0.9} rotationIntensity={0.12} floatIntensity={0.4} floatingRange={[-0.06, 0.06]}>
        <MarkParts reduce={reduce} />
      </Float>
      <EffectComposer multisampling={4}>
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Noise opacity={0.035} premultiply blendFunction={BlendFunction.ADD} />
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
 * The cover render: the Namera mark as machined satin-black blocks in four finishes, assembling from its parts in
 * greyscale studio light, on a transparent canvas. Its own canvas (not a shared `<Stage>` view) so it can run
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
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      >
        <Scene reduce={reduce ?? prefersReduced} />
      </Canvas>
    </div>
  )
}
