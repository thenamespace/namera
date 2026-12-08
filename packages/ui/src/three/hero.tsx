import { Environment, Lightformer } from "@react-three/drei"
import { Canvas, useFrame } from "@react-three/fiber"
import { type CSSProperties, type RefObject, useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { useMediaQuery } from "usehooks-ts"
import Mark from "../art/objects/mark.tsx"
import { cn } from "../lib/cn.ts"

/*
 * The home hero's mark, live: the art library's machined mark (gloss black comb, perforated grille, ribbed and
 * bead-blasted bars, steel dot) lit by the art studio's softboxes as environment light, so its reflections match the
 * path-traced stills. The canvas is transparent: the hero paints the floor and the light behind it.
 */

/** `rate` (radians a second) moved to the nearest one that completes whole turns in `loop` seconds. */
const looped = (rate: number, loop: number | undefined) => {
  if (loop === undefined) return rate
  const step = (Math.PI * 2) / loop
  return Math.max(1, Math.round(rate / step)) * step
}

const easeOutExpo = (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k))

/** The mark turning in from the side, then swaying slowly and leaning towards the pointer. */
function Turning(
  { loop, reduce, time }: {
    readonly reduce: boolean
    readonly loop: number | undefined
    readonly time: number | undefined
  }
) {
  const group = useRef<THREE.Group>(null)
  const pointer = useRef<readonly [number, number]>([0, 0])
  useEffect(() => {
    if (reduce || loop !== undefined) return
    const move = (e: PointerEvent) => {
      pointer.current = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]
    }
    addEventListener("pointermove", move, { passive: true })
    return () => removeEventListener("pointermove", move)
  }, [reduce, loop])
  useFrame((state, dt) => {
    if (!group.current) return
    const t = time ?? (reduce ? 0 : state.clock.elapsedTime)
    const enter = reduce || loop !== undefined ? 1 : easeOutExpo(t / 2.2)
    const [px, py] = pointer.current
    const yaw = -0.42 + Math.sin(t * looped(0.35, loop)) * 0.14 + px * 0.16 - (1 - enter) * 0.9
    const pitch = 0.14 + Math.sin(t * looped(0.27, loop)) * 0.035 + py * 0.06
    // A recording sets the pose straight from the clock, so the loop closes exactly; live, it eases.
    const { rotation } = group.current
    rotation.y = loop === undefined ? THREE.MathUtils.damp(rotation.y, yaw, 4, dt) : yaw
    rotation.x = loop === undefined ? THREE.MathUtils.damp(rotation.x, pitch, 4, dt) : pitch
    group.current.position.y = Math.sin(t * looped(0.6, loop)) * 0.015
  })
  return (
    <group ref={group} rotation={[0.14, reduce ? -0.42 : -1.3, 0.02]}>
      <Mark />
    </group>
  )
}

/** The art studio's light as reflections: a big softbox up and left, a rim strip behind on the right, a softer panel
    in front on the left that gives the gloss faces their sheen, and a dim sky overhead. */
function Studio() {
  return (
    <Environment resolution={512} frames={1}>
      <Lightformer form="rect" intensity={3.2} position={[-7, 6, 6]} scale={[10, 10, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={2.6} position={[18, 3, -6]} scale={[1.2, 16, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={5} position={[-4.5, 1.6, 4]} scale={[8, 6, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.25} position={[0, 12, 0]} scale={[30, 30, 1]} target={[0, 0, 0]} />
    </Environment>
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
  /** Hold still at the rest pose. Defaults to the reduced-motion preference. */
  readonly reduce?: boolean
  /** Seconds after which the motion repeats exactly, with no entrance or pointer: for recording it as a video. */
  readonly loop?: number
  /** Seconds into the loop to show, in place of the clock: a recording sets it for each frame. */
  readonly time?: number
}

/**
 * The cover render: Namera's mark as machined blocks in studio light, turning slowly, on a transparent canvas. It
 * stops rendering when scrolled out of view. Decorative.
 */
export function MarkHero({ className, loop, reduce, style, time }: MarkHeroProps) {
  const prefersReduced = useMediaQuery("(prefers-reduced-motion: reduce)")
  const holder = useRef<HTMLDivElement>(null)
  const visible = useInView(holder)
  return (
    <div ref={holder} data-slot="mark-hero" aria-hidden="true" className={cn("relative", className)} style={style}>
      <Canvas
        dpr={[1, 2]}
        frameloop={visible ? "always" : "never"}
        camera={{ fov: 26, position: [0.1, 0.3, 3.5], near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <Studio />
        <Turning reduce={reduce ?? prefersReduced} loop={loop} time={time} />
      </Canvas>
    </div>
  )
}
