import { PerspectiveCamera, View } from "@react-three/drei"
import { Canvas, useFrame } from "@react-three/fiber"
import {
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react"
import * as THREE from "three"
import { useMediaQuery } from "usehooks-ts"
import { cn } from "../lib/cn.ts"
import { TileSkin } from "./materials.tsx"
import { type ObjectKind, OBJECTS } from "./objects.tsx"
import { squircle } from "./shapes.tsx"
import { Glow, makeSweepMaterial, Pool, Shade, type SweepMaterial } from "./sprites.tsx"
import { Studio } from "./studio.tsx"

const TILE = 2.5
const TILE_DEPTH = 0.24
const TILE_BEVEL = 0.16
const FACE_Z = TILE_DEPTH / 2 + TILE_BEVEL

/** Every object rests at the same three-quarter angle, so a grid of tiles reads as one set. */
export const REST = { x: 0.16, y: -0.34 } as const

let tileGeometryCache: THREE.ExtrudeGeometry | undefined
function tileGeometry(): THREE.ExtrudeGeometry {
  if (tileGeometryCache === undefined) {
    tileGeometryCache = new THREE.ExtrudeGeometry(squircle(TILE - TILE_BEVEL * 1.8, 3.5), {
      depth: TILE_DEPTH,
      bevelEnabled: true,
      bevelThickness: TILE_BEVEL,
      bevelSize: TILE_BEVEL * 0.9,
      bevelSegments: 14,
      curveSegments: 160
    })
    tileGeometryCache.center()
  }
  return tileGeometryCache
}

const easeOut = (k: number) => 1 - Math.pow(1 - k, 3)

/** Pointer input written by the tile's DOM handlers and read by the frame loop. */
interface PointerInput {
  /** Pointer position over the tile, -1..1. */
  x: number
  y: number
  hovering: boolean
  dragging: boolean
  /** Total drag spin (radians) and the latest drag step, which becomes momentum on release. */
  dragSpin: number
  dragVel: number
  /** Vertical drag tilt. */
  dragX: number
  last: readonly [number, number] | null
}

interface TileSceneProps {
  readonly kind: ObjectKind
  readonly tint: string
  readonly bare: boolean
  /** No idle sway. */
  readonly still: boolean
  /** Light sweep across the face on hover. */
  readonly sweep: boolean
  /** Moves on its own: a wider sway, a light sweep every few seconds and a breathing glow. */
  readonly idle: boolean
  /** Seconds after which the idle motion repeats exactly; for capturing it as a looping image. */
  readonly loop: number | undefined
  readonly pointer: RefObject<PointerInput>
}

type SweepMesh = THREE.Mesh<THREE.PlaneGeometry, SweepMaterial>

/** Seconds between idle light sweeps. */
const IDLE_CYCLE = 5.5

/** `rate` (radians a second) moved to the nearest one that completes whole turns in `loop` seconds. */
const looped = (rate: number, loop: number | undefined) => {
  if (loop === undefined) return rate
  const step = (Math.PI * 2) / loop
  return Math.max(1, Math.round(rate / step)) * step
}

function TileScene({ bare, idle, kind, loop, pointer, still, sweep: sweepOn, tint }: TileSceneProps) {
  const Object3D = OBJECTS[kind].component
  const tile = useRef<THREE.Group>(null)
  const group = useRef<THREE.Group>(null)
  const sweepLight = useRef<THREE.PointLight>(null)
  const sweepMesh = useRef<SweepMesh>(null)
  const underLight = useRef<THREE.PointLight>(null)
  // Motion integrated by the frame loop: damped pointer, spin with momentum, hover sweep start.
  const motion = useRef({ sx: 0, sy: 0, spin: 0, vel: 0, seenDragSpin: 0, sweepAt: null as number | null })
  const sweep = useMemo(() => makeSweepMaterial(tint), [tint])
  const phase = useMemo(() => [...kind].reduce((a, c) => a + c.charCodeAt(0), 0) % 17, [kind])

  useFrame((state, dt) => {
    const p = pointer.current
    const m = motion.current
    const t = state.clock.elapsedTime
    if (p.hovering && sweepOn) {
      if (m.sweepAt === null) m.sweepAt = t
    } else if (idle && !still) {
      // One sweep every IDLE_CYCLE seconds, offset per object so neighbours don't flash together.
      const period = loop === undefined ? IDLE_CYCLE : loop / Math.max(1, Math.round(loop / IDLE_CYCLE))
      const cycle = (t + phase * 0.37) % period
      m.sweepAt = cycle < 1.1 ? t - cycle : null
    } else m.sweepAt = null
    m.spin += p.dragSpin - m.seenDragSpin
    m.seenDragSpin = p.dragSpin
    if (p.dragging) {
      m.vel = p.dragVel
    } else {
      // Momentum, then ease home to the nearest full turn.
      m.spin += m.vel
      m.vel *= 0.94
      m.spin = THREE.MathUtils.damp(m.spin, Math.round(m.spin / (Math.PI * 2)) * Math.PI * 2, 1.4, dt)
    }
    m.sx = THREE.MathUtils.damp(m.sx, p.x, 6, dt)
    m.sy = THREE.MathUtils.damp(m.sy, p.y, 6, dt)
    const sway = still ? 0 : idle ? 2.2 : 1
    if (group.current) {
      group.current.rotation.y = REST.y + Math.sin(t * looped(0.5, loop) + phase) * 0.1 * sway + m.sx * 0.45 + m.spin
      group.current.rotation.x = REST.x + Math.sin(t * looped(0.37, loop) + phase) * 0.05 * sway - m.sy * 0.32 + p.dragX
      // Idle tiles stay put: they turn in place rather than bob up and down.
      group.current.position.y = idle ? 0 : Math.sin(t * looped(0.8, loop) + phase) * 0.03 * sway
    }
    if (underLight.current) {
      underLight.current.intensity = idle && !still
        ? 4 + Math.sin(t * looped(1.3, loop) + phase) * 1.6
        : 4
    }
    if (tile.current) {
      tile.current.rotation.y = m.sx * 0.12
      tile.current.rotation.x = -m.sy * 0.1
    }
    const k = m.sweepAt === null ? 1 : Math.min(1, (t - m.sweepAt) / 1.1)
    if (sweepMesh.current) {
      const uniforms = sweepMesh.current.material.uniforms
      uniforms.uT.value = -2.3 + 4.6 * easeOut(k)
      uniforms.uA.value = k < 1 ? 0.22 * Math.sin(k * Math.PI) : 0
    }
    if (sweepLight.current) {
      sweepLight.current.position.x = -2.6 + 5.2 * easeOut(k)
      sweepLight.current.intensity = k < 1 ? 14 * Math.sin(k * Math.PI) : 0
    }
  })

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0.12, 9]} fov={20} onUpdate={(c) => c.lookAt(0, 0, 0)} />
      <Studio tint={tint} />
      <ambientLight intensity={0.04} />
      <pointLight
        ref={underLight}
        position={[0, -1.9, FACE_Z + 0.5]}
        color={tint}
        intensity={4}
        distance={3}
        decay={2}
      />
      <pointLight ref={sweepLight} position={[-2.6, 1.6, 2.4]} intensity={0} distance={6} decay={2} />
      <group ref={tile}>
        {bare ? <Glow tint={tint} size={2.4} opacity={0.12} position-z={-0.6} /> : (
          <>
            <mesh geometry={tileGeometry()}>
              <TileSkin />
            </mesh>
            <Shade z={FACE_Z + 0.004} />
            <Pool tint={tint} opacity={0.55} z={FACE_Z + 0.006} />
            <mesh ref={sweepMesh} position-z={FACE_Z + 0.008} material={sweep} renderOrder={3}>
              <planeGeometry args={[TILE, TILE]} />
            </mesh>
          </>
        )}
        <group position-z={bare ? 0 : FACE_Z + 0.5} scale={bare ? 1.04 : 0.8}>
          <group ref={group}>
            <Object3D tint={tint} />
          </group>
        </group>
      </group>
    </>
  )
}

function usePointer(interactive: boolean) {
  const pointer = useRef<PointerInput>({
    x: 0,
    y: 0,
    hovering: false,
    dragging: false,
    dragSpin: 0,
    dragVel: 0,
    dragX: 0,
    last: null
  })
  const handlers = useMemo(() => {
    const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
      const p = pointer.current
      if (p.dragging && p.last) {
        const dx = e.clientX - p.last[0]
        const dy = e.clientY - p.last[1]
        p.dragSpin += dx * 0.012
        p.dragVel = dx * 0.012
        p.dragX = THREE.MathUtils.clamp(p.dragX + dy * 0.006, -0.7, 0.7)
        p.last = [e.clientX, e.clientY]
        return
      }
      const r = e.currentTarget.getBoundingClientRect()
      p.x = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1)
      p.y = THREE.MathUtils.clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1)
    }
    const hover = {
      onPointerEnter: () => {
        pointer.current.hovering = true
      },
      onPointerLeave: () => {
        Object.assign(pointer.current, { x: 0, y: 0, hovering: false })
      },
      onPointerMove
    }
    if (!interactive) return hover
    return {
      ...hover,
      onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        Object.assign(pointer.current, { dragging: true, last: [e.clientX, e.clientY], dragVel: 0 })
      },
      onPointerUp: () => {
        Object.assign(pointer.current, { dragging: false, last: null, dragX: 0 })
      }
    }
  }, [interactive])
  return [pointer, handlers] as const
}

/** A tile's own transparent canvas, rendering only while it is on screen. Matches `<Stage>`'s renderer settings. */
function OwnCanvas({ children, className }: { readonly children: ReactNode; readonly className: string }) {
  const holder = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const element = holder.current
    if (element === null) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={holder} className={cn("pointer-events-none", className)}>
      <Canvas
        dpr={[1, 2]}
        frameloop={visible ? "always" : "never"}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05
        }}
      >
        {children}
      </Canvas>
    </div>
  )
}

export interface IconTileProps {
  readonly kind: ObjectKind
  /** Size in px. */
  readonly size?: number
  /** Drop the tile and show the object alone. */
  readonly bare?: boolean
  /** Let the pointer drag-spin the object. */
  readonly interactive?: boolean
  /** No idle sway. Defaults to the reduced-motion preference. */
  readonly still?: boolean
  /** Override the object's light colour. */
  readonly tint?: string
  /** Animate on its own (for marketing pages): wider sway, a periodic light sweep, a breathing glow. */
  readonly idle?: boolean
  /**
   * Draw into its own canvas instead of the shared `<Stage>`. The shared canvas is fixed and follows each tile a
   * frame behind, so tiles drift while the page scrolls; a canvas of its own scrolls with the page. Use it where a
   * few tiles sit in long scrolling pages; it pauses while off screen.
   */
  readonly standalone?: boolean
  /** Seconds after which the idle motion repeats exactly, for recording it as a looping image. */
  readonly loop?: number
  readonly className?: string
  readonly style?: CSSProperties
}

/**
 * A rendered icon tile: a matte squircle with one object resting on it, tilting towards the
 * pointer and catching a light sweep on hover. Renders through the shared `<Stage>` canvas, so
 * the app must mount `<Stage />` once, unless it is `standalone`. Decorative: label it in the surrounding UI.
 */
export function IconTile(
  {
    bare = false,
    className,
    idle = false,
    interactive = false,
    kind,
    loop,
    size = 168,
    standalone = false,
    still,
    style,
    tint
  }: IconTileProps
) {
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)")
  const light = tint ?? OBJECTS[kind].tint
  const [pointer, handlers] = usePointer(interactive)
  const scene = (
    <TileScene
      key={`${kind}${light}`}
      kind={kind}
      tint={light}
      bare={bare}
      still={still ?? reduce}
      sweep={!reduce}
      idle={idle}
      loop={loop}
      pointer={pointer}
    />
  )
  return (
    <div
      data-slot="icon-tile"
      data-bare={bare ? "" : undefined}
      data-interactive={interactive ? "" : undefined}
      aria-hidden="true"
      className={cn(
        "relative aspect-square max-w-full flex-none",
        interactive && "cursor-grab touch-pan-y active:cursor-grabbing",
        className
      )}
      style={{ width: size, height: size, "--tint": light, ...style } as CSSProperties}
      {...handlers}
    >
      <span
        className={cn(
          "pointer-events-none absolute inset-x-[16%] h-[22%] rounded-full bg-(--tint) blur-[30px]",
          bare ? "bottom-[4%] opacity-14" : "-bottom-[4%] opacity-20"
        )}
      />
      {standalone ?
        <OwnCanvas className="absolute -inset-[12%]">{scene}</OwnCanvas> :
        <View className="absolute -inset-[12%]">{scene}</View>}
    </div>
  )
}
