import { Environment, Lightformer, RoundedBox } from "@react-three/drei"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { type CSSProperties, type Ref, type RefObject, useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { cn } from "../lib/cn.ts"
import { Bloom, EffectComposer, ToneMapping, ToneMappingMode } from "./effects.tsx"
import { Lit, rim } from "./materials.tsx"
import { keyShape, markShapes, rrect, shieldShape } from "./shapes.tsx"
import { ADDITIVE, Glow } from "./sprites.tsx"
import { radial } from "./textures.tsx"

/*
 * The exploded permission stack. Four glass slabs, top to bottom: session key, policies,
 * Smart Sessions, smart account. Scroll drives everything through a 0..1 progress ref:
 *   0.00–0.30  the stack separates
 *   0.32–0.60  an allowed operation falls through every layer and lands on the account
 *   0.64–0.88  an operation over the spend limit falls and is stopped at the policy layer
 * Labels live in the DOM; the scene positions them each frame so leader lines never cross.
 */

export type StackLayerId = "key" | "policy" | "sessions" | "account"

export interface StackLayer {
  readonly id: StackLayerId
  readonly tint: string
  readonly name: string
  readonly spec: string
}

export const STACK_LAYERS: ReadonlyArray<StackLayer> = [
  { id: "key", tint: "#8f7dff", name: "Session key", spec: "secp256k1 · held by the agent" },
  { id: "policy", tint: "#46d9c8", name: "Policies", spec: "Deny by default · 100 USDC a day" },
  { id: "sessions", tint: "#4aa3ff", name: "Smart Sessions", spec: "ERC-7579 validator" },
  { id: "account", tint: "#b49bff", name: "Smart account", spec: "Kernel 3.3 · EntryPoint 0.7" }
]

export type StackPhase = "idle" | "a-falling" | "a-done" | "b-falling" | "b-done"

export interface StackTimeline {
  /** How far the slabs have separated, 0..1. */
  readonly explode: number
  /** Progress of the allowed operation, 0..1. */
  readonly a: number
  /** Progress of the denied operation, 0..1. */
  readonly b: number
  readonly phase: StackPhase
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Where the diagram is at scroll progress `p` (0..1). */
export function stackTimeline(p: number): StackTimeline {
  const explode = smooth(0, 0.3, p)
  const a = clamp01((p - 0.32) / 0.28)
  const b = clamp01((p - 0.64) / 0.24)
  const phase: StackPhase = p < 0.31
    ? "idle"
    : p < 0.62
    ? (a < 1 ? "a-falling" : "a-done")
    : b < 1
    ? "b-falling"
    : "b-done"
  return { explode, a, b, phase }
}

const ALLOW = new THREE.Color("#3ddc97")
const DENY = new THREE.Color("#ff6166")
const WHITE = new THREE.Color("#ffffff")
const W = 3.2
const D = 2.1
const H = 0.16

const gapFor = (explode: number) => THREE.MathUtils.lerp(0.22, 1.0, explode)
const layerY = (i: number, gap: number) => (1.5 - i) * gap

type LabelState = "idle" | "active" | "passed" | "allow" | "deny"

/** Scene state written by the driver each frame and read by every part; never rendered by React. */
interface StackState {
  p: number
  gap: number
  light: Array<number>
  flash: Array<THREE.Color | null>
  labelState: Array<LabelState>
  /** Deny ripple on the policy layer, 0..1. */
  ring: number
  packet: { visible: boolean; y: number; trail: number; color: THREE.Color }
}

interface LabelElements {
  svg: SVGSVGElement | null
  items: Array<HTMLLIElement | null>
  lines: Array<SVGPathElement | null>
  dots: Array<SVGCircleElement | null>
}

/** A rounded-rect outline along the slab's top edge, lit. */
function EdgeLine({ material }: { readonly material: Ref<THREE.MeshBasicMaterial> }) {
  const geometry = useMemo(() => {
    const points = rrect(W - 0.05, D - 0.05, 0.2).getPoints(40).map((v) => new THREE.Vector3(v.x, 0, -v.y))
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true, "catmullrom", 0), 220, 0.012, 6, true)
  }, [])
  return (
    <mesh geometry={geometry} position-y={H / 2 + 0.002}>
      <meshBasicMaterial ref={material} color="#ffffff" toneMapped={false} transparent opacity={0.35} />
    </mesh>
  )
}

const GLYPHS: Readonly<Record<StackLayerId, () => Array<THREE.Shape>>> = {
  key: keyShape,
  policy: () => shieldShape(0.9),
  sessions: () => [rrect(1.5, 0.18, 0.09, 0, 0.36), rrect(1.5, 0.18, 0.09, 0, 0), rrect(1.5, 0.18, 0.09, 0, -0.36)],
  account: () => {
    const { bars, main } = markShapes()
    return [main, ...bars]
  }
}

function useFlatGlyph(id: StackLayerId) {
  return useMemo(() => {
    const geometry = new THREE.ExtrudeGeometry(GLYPHS[id](), { depth: 0.015, bevelEnabled: false, curveSegments: 32 })
    geometry.center()
    return geometry
  }, [id])
}

interface SlabProps {
  readonly index: number
  readonly layer: StackLayer
  readonly state: RefObject<StackState>
}

function Slab({ index, layer, state }: SlabProps) {
  const group = useRef<THREE.Group>(null)
  const glyphMaterial = useRef<THREE.MeshBasicMaterial>(null)
  const edge = useRef<THREE.MeshBasicMaterial>(null)
  const glyph = useFlatGlyph(layer.id)
  const tint = useMemo(() => new THREE.Color(layer.tint), [layer.tint])
  const scratch = useMemo(() => new THREE.Color(), [])
  useFrame(() => {
    const s = state.current
    if (group.current) group.current.position.y = layerY(index, s.gap)
    const level = s.light[index] ?? 0
    const color = s.flash[index] ?? tint
    scratch.copy(WHITE).lerp(color, Math.min(1, level * 1.2))
    if (edge.current) {
      edge.current.color.copy(scratch).multiplyScalar(0.55 + level * 2.4)
      edge.current.opacity = 0.35 + level * 0.65
    }
    glyphMaterial.current?.color.copy(color).multiplyScalar(0.75 + level * 2.6)
  })
  return (
    <group ref={group}>
      <RoundedBox args={[W, H, D]} radius={0.07} smoothness={6}>
        <meshPhysicalMaterial
          color="#c9cbd6"
          transmission={1}
          thickness={0.6}
          roughness={0.28}
          ior={1.4}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.1}
          attenuationColor="#20222c"
          attenuationDistance={0.9}
          envMapIntensity={1.2}
          {...rim(0.35, 2.6)}
        />
      </RoundedBox>
      <EdgeLine material={edge} />
      <mesh geometry={glyph} rotation-x={-Math.PI / 2} position={[-0.95, H / 2 + 0.01, 0.42]} scale={0.32}>
        <meshBasicMaterial ref={glyphMaterial} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Packet({ state }: { readonly state: RefObject<StackState> }) {
  const group = useRef<THREE.Group>(null)
  const core = useRef<THREE.MeshPhysicalMaterial>(null)
  const glow = useRef<THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>>(null)
  const trail = useRef<THREE.Mesh>(null)
  const ring = useRef<THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>>(null)
  const trailMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: radial(),
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        ...ADDITIVE
      }),
    []
  )
  useFrame(() => {
    const s = state.current
    if (!group.current || !core.current || !glow.current || !trail.current || !ring.current) return
    ring.current.visible = s.ring > 0 && s.ring < 1
    if (ring.current.visible) {
      ring.current.position.y = layerY(1, s.gap) + H / 2 + 0.02
      ring.current.scale.setScalar(0.3 + s.ring * 2.6)
      ring.current.material.opacity = (1 - s.ring) * 0.9
    }
    group.current.visible = s.packet.visible
    if (!s.packet.visible) return
    group.current.position.y = s.packet.y
    core.current.emissive.copy(s.packet.color)
    glow.current.material.color.copy(s.packet.color)
    trailMaterial.color.copy(s.packet.color)
    trail.current.scale.y = s.packet.trail
    trail.current.position.y = s.packet.trail * 0.5
  })
  return (
    <>
      <group ref={group}>
        <mesh>
          <sphereGeometry args={[0.1, 32, 32]} />
          <Lit ref={core} tint="#ffffff" intensity={6} />
        </mesh>
        <Glow ref={glow} tint="#ffffff" size={0.9} opacity={0.9} />
        <mesh ref={trail} material={trailMaterial}>
          <planeGeometry args={[0.08, 1]} />
        </mesh>
      </group>
      <mesh ref={ring} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.28, 0.31, 96]} />
        <meshBasicMaterial color={DENY} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </>
  )
}

/** Projects each slab's right-front corner and moves the DOM labels and leader lines to match. */
function Leaders(
  { labels, state }: { readonly state: RefObject<StackState>; readonly labels: RefObject<LabelElements> }
) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const elements = labels.current
    if (!elements.svg) return
    const { gap, labelState } = state.current
    const narrow = size.width < 640
    const anchors = STACK_LAYERS.map((_, i) => {
      v.set(W / 2 - 0.1, layerY(i, gap) + H / 2, D / 2 - 0.1).project(camera)
      return [(v.x + 1) * 0.5 * size.width, (1 - v.y) * 0.5 * size.height] as const
    })
    // Labels sit in a column clear of the stack's right edge, so lines never cross a slab.
    const right = Math.max(...anchors.map(([x]) => x))
    const lx = narrow ? Math.min(right + 56, size.width - 112) : Math.max(right + 120, size.width * 0.66)
    let previous = -Infinity
    anchors.forEach(([ax, ay], i) => {
      const ly = Math.max(ay, previous + (narrow ? 44 : 64))
      previous = ly
      const label = elements.items[i]
      const line = elements.lines[i]
      const dot = elements.dots[i]
      if (label) {
        label.style.transform = `translate(${lx}px, ${ly}px) translateY(-50%)`
        label.dataset["state"] = labelState[i] ?? "idle"
      }
      line?.setAttribute(
        "d",
        `M${ax.toFixed(1)} ${ay.toFixed(1)} L${(lx - 34).toFixed(1)} ${ly.toFixed(1)} L${(lx - 10).toFixed(1)} ${
          ly.toFixed(1)
        }`
      )
      dot?.setAttribute("cx", ax.toFixed(1))
      dot?.setAttribute("cy", ay.toFixed(1))
    })
  })
  return null
}

function Rig() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  useFrame(() => {
    const narrow = size.width / size.height < 0.9
    camera.position.set(narrow ? 9 : 6.6, narrow ? 6.2 : 4.6, narrow ? 15.5 : 9)
    camera.lookAt(narrow ? 0.5 : 1.15, narrow ? -0.2 : 0.2, 0)
  })
  return null
}

interface StackSceneProps {
  readonly progress: RefObject<number>
  readonly labels: RefObject<LabelElements>
  readonly onPhase: (phase: StackPhase) => void
}

function StackScene({ labels, onPhase, progress }: StackSceneProps) {
  const state = useRef<StackState>({
    p: 0,
    gap: 0.22,
    light: [0, 0, 0, 0],
    flash: [],
    labelState: [],
    ring: 0,
    packet: { visible: false, y: 0, trail: 0, color: WHITE }
  })
  const lastPhase = useRef<StackPhase | null>(null)
  // Priority -1: the timeline updates before the slabs, packet and labels read it in the same frame.
  useFrame((_, dt) => {
    const s = state.current
    // Ease toward the scroll position so wheel steps don't jump.
    s.p = THREE.MathUtils.damp(s.p, progress.current, 7, dt)
    const { a, b, explode, phase } = stackTimeline(s.p)
    s.gap = gapFor(explode)
    const top = layerY(0, s.gap) + 1.5
    s.light = [0, 0, 0, 0]
    s.flash = [null, null, null, null]
    s.labelState = ["idle", "idle", "idle", "idle"]
    s.ring = 0
    s.packet.visible = false
    const runThrough = (t: number, stopAt: number, verdict: "allow" | "deny") => {
      const end = layerY(stopAt, s.gap) + H / 2 + 0.1
      const y = THREE.MathUtils.lerp(top, end, Math.pow(t, 1.35))
      s.packet.visible = true
      s.packet.y = y
      s.packet.trail = t > 0.02 && t < 1 ? 0.9 : 0
      s.packet.color = t < 1 ? WHITE : verdict === "allow" ? ALLOW : DENY
      for (let i = 0; i <= stopAt; i++) {
        const ly = layerY(i, s.gap)
        const near = 1 - Math.min(1, Math.abs(y - ly) / 0.55)
        const passed = y < ly + 0.05
        s.light[i] = Math.max(near, passed ? 0.35 : 0)
        s.labelState[i] = near > 0.2 ? "active" : passed ? "passed" : "idle"
      }
      if (t >= 1) {
        s.light[stopAt] = 1
        s.flash[stopAt] = verdict === "allow" ? ALLOW : DENY
        s.labelState[stopAt] = verdict
      }
    }
    if (phase === "a-falling" || phase === "a-done") runThrough(a, 3, "allow")
    if (phase === "b-falling" || phase === "b-done") {
      runThrough(b, 1, "deny")
      if (b >= 1) s.ring = clamp01((s.p - 0.88) / 0.1)
    }
    if (phase !== lastPhase.current) {
      lastPhase.current = phase
      onPhase(phase)
    }
  }, -1)
  return (
    <>
      {STACK_LAYERS.map((layer, i) => <Slab key={layer.id} index={i} layer={layer} state={state} />)}
      <Packet state={state} />
      <Leaders state={state} labels={labels} />
    </>
  )
}

function StackCanvas(props: StackSceneProps) {
  return (
    <Canvas
      className="absolute! inset-0"
      dpr={[1, 2]}
      camera={{ fov: 30, position: [5.6, 3.9, 7.6] }}
      gl={{ antialias: false }}
    >
      <color attach="background" args={["#000"]} />
      <Rig />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={2} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[0.6, 8, 1]} />
        <Lightformer
          form="rect"
          color="#cfe0ff"
          intensity={1.4}
          position={[6, 1, 2]}
          rotation-y={-Math.PI / 2}
          scale={[0.6, 8, 1]}
        />
        <Lightformer
          form="rect"
          color="#8f7dff"
          intensity={1.5}
          position={[0, -5, 2]}
          rotation-x={-Math.PI / 2}
          scale={[8, 3, 1]}
        />
      </Environment>
      <StackScene {...props} />
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.7} luminanceSmoothing={0.15} radius={0.6} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  )
}

/** 0..1 as the track scrolls through the viewport: 0 when its top reaches the top, 1 when its bottom does. */
function useScrollProgress(track: RefObject<HTMLElement | null>) {
  const progress = useRef(0)
  useEffect(() => {
    const update = () => {
      const element = track.current
      if (!element) return
      const r = element.getBoundingClientRect()
      progress.current = clamp01(-r.top / (r.height - innerHeight))
    }
    update()
    addEventListener("scroll", update, { passive: true })
    addEventListener("resize", update)
    return () => {
      removeEventListener("scroll", update)
      removeEventListener("resize", update)
    }
  }, [track])
  return progress
}

type Tone = "allow" | "deny" | "active"

const OPERATIONS: Readonly<
  Record<StackPhase, { readonly call?: string; readonly args: string; readonly status?: readonly [Tone, string] }>
> = {
  idle: { args: "Scroll to send an operation" },
  "a-falling": { call: "transfer", args: "25 USDC → 0x7a3f…c91e", status: ["active", "Checking"] },
  "a-done": { call: "transfer", args: "25 USDC → 0x7a3f…c91e", status: ["allow", "Allowed"] },
  "b-falling": { call: "transfer", args: "900 USDC → 0x7a3f…c91e", status: ["active", "Checking"] },
  "b-done": { call: "transfer", args: "900 USDC → 0x7a3f…c91e", status: ["deny", "Denied · over daily limit"] }
}

const TONE_CLASS: Readonly<Record<Tone, string>> = {
  allow: "text-allow bg-allow/10 shadow-[inset_0_0_0_0.75px_rgb(61_220_151/0.22)]",
  deny: "text-deny bg-deny/10 shadow-[inset_0_0_0_0.75px_rgb(255_97_102/0.22)]",
  active: "text-active bg-active/10 shadow-[inset_0_0_0_0.75px_rgb(74_163_255/0.24)]"
}

export interface PermissionStackProps {
  readonly className?: string
}

/**
 * The exploded permission stack, scroll-driven: a tall track (340vh) with a sticky stage. Scrolling
 * separates the four layers, sends an allowed transfer through to the account, then a transfer over
 * the daily limit that the policy layer stops. The current operation is announced politely.
 */
export function PermissionStack({ className }: PermissionStackProps) {
  const track = useRef<HTMLDivElement>(null)
  const progress = useScrollProgress(track)
  const labels = useRef<LabelElements>({ svg: null, items: [], lines: [], dots: [] })
  const [phase, setPhase] = useState<StackPhase>("idle")
  const operation = OPERATIONS[phase]
  return (
    <div ref={track} data-slot="permission-stack" className={cn("relative h-[340vh]", className)}>
      <div className="sticky top-0 h-screen min-h-[560px] overflow-hidden rounded-[28px] bg-black shadow-hairline max-sm:rounded-[20px]">
        <StackCanvas progress={progress} labels={labels} onPhase={setPhase} />
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
          ref={(el) => {
            labels.current.svg = el
          }}
        >
          {STACK_LAYERS.map((layer, i) => (
            <g key={layer.id}>
              <path
                className="fill-none stroke-white/28 [stroke-width:0.75]"
                ref={(el) => {
                  labels.current.lines[i] = el
                }}
              />
              <circle
                r="2.5"
                className="fill-white drop-shadow-[0_0_4px_rgb(255_255_255/0.8)]"
                ref={(el) => {
                  labels.current.dots[i] = el
                }}
              />
            </g>
          ))}
        </svg>
        <ol className="pointer-events-none absolute inset-0 m-0 list-none p-0">
          {STACK_LAYERS.map((layer, i) => (
            <li
              key={layer.id}
              data-state="idle"
              style={{ "--tint": layer.tint } as CSSProperties}
              className={cn(
                "group absolute top-0 left-0 grid gap-1 border-l-[1.5px] border-white/14 pl-3 will-change-transform",
                "transition-[border-color] duration-(--duration-base) ease-glide",
                "data-[state=active]:border-(--tint) data-[state=allow]:border-allow data-[state=deny]:border-deny"
              )}
              ref={(el) => {
                labels.current.items[i] = el
              }}
            >
              <span
                className={cn(
                  "font-sans text-[15px] leading-[1.2] font-medium tracking-[-0.015em] text-fg-2 max-sm:text-[13px]",
                  "transition-colors duration-(--duration-base) ease-glide",
                  "group-data-[state=active]:text-fg-1 group-data-[state=passed]:text-fg-1",
                  "group-data-[state=allow]:text-allow group-data-[state=deny]:text-deny"
                )}
              >
                {layer.name}
              </span>
              <span className="font-mono text-[11.5px] leading-[1.3] whitespace-nowrap text-fg-3 transition-colors duration-(--duration-base) ease-glide group-data-[state=deny]:text-deny max-sm:hidden">
                {layer.spec}
              </span>
            </li>
          ))}
        </ol>
        <div
          aria-live="polite"
          className="absolute top-6 left-6 grid min-w-[260px] justify-items-start gap-2.5 rounded-2xl bg-linear-to-b from-[rgb(28_28_32/0.7)] to-[rgb(14_14_16/0.7)] px-[18px] py-4 shadow-lift-2 backdrop-blur-[18px] max-sm:inset-x-3 max-sm:top-3 max-sm:min-w-0 max-sm:px-3.5 max-sm:py-3"
        >
          <span className="text-label font-mono text-fg-3 uppercase">Operation</span>
          <span className="flex items-baseline gap-2 text-[13px]">
            {operation.call && <span className="font-mono text-tint-blue">{operation.call}</span>}
            <span className={operation.call ? "font-mono text-fg-1 tabular-nums" : "text-[13.5px] text-fg-3"}>
              {operation.args}
            </span>
          </span>
          {operation.status && (
            <span
              className={cn(
                "inline-flex h-[22px] items-center gap-1.5 rounded-[7px] px-2 font-sans text-xs font-medium whitespace-nowrap",
                TONE_CLASS[operation.status[0]]
              )}
            >
              <i className="size-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]" />
              {operation.status[1]}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
