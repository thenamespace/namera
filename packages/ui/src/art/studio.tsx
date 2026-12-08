import { Canvas, useThree } from "@react-three/fiber"
import { type ReactNode, useCallback, useEffect, useMemo } from "react"
import * as THREE from "three"
import { GradientEquirectTexture, PhysicalCamera } from "three-gpu-pathtracer"
import { WebGPUPathTracer } from "three-gpu-pathtracer/r3f"
import { WebGPURenderer } from "three/webgpu"

/*
 * The editorial art studio: path-traced stills of objects and pattern fields on charcoal, lit like a product shot.
 * One large softbox overhead and slightly left, a thin rim strip behind, a curved charcoal sweep, depth of field.
 * Rendered once in the browser (WebGPU) and captured to images; never shipped as live 3D.
 */

export interface ArtCameraProps {
  readonly position: readonly [number, number, number]
  readonly target?: readonly [number, number, number]
  readonly fov?: number
  /** Lower is a shallower focus; 0 turns depth of field off. */
  readonly fStop?: number
}

/** A physical camera with depth of field, focused on its target. */
const ORIGIN = [0, 0, 0] as const

function ArtCamera({ position, target = ORIGIN, fov = 30, fStop = 0 }: ArtCameraProps) {
  const set = useThree((state) => state.set)
  const size = useThree((state) => state.size)
  const camera = useMemo(() => {
    const physical = new PhysicalCamera(fov, size.width / size.height, 0.1, 200)
    physical.position.set(...position)
    physical.lookAt(...target)
    physical.focusDistance = physical.position.distanceTo(new THREE.Vector3(...target))
    physical.fStop = fStop === 0 ? 1000 : fStop
    physical.apertureBlades = 6
    physical.updateProjectionMatrix()
    return physical
  }, [fov, size, position, target, fStop])
  useEffect(() => set({ camera }), [camera, set])
  return null
}

/** Emissive panels light the scene the way softboxes do: the path tracer samples them as area lights. Each faces
    the subject at the origin. */
export function Softbox(
  { position, scale, intensity }: {
    readonly position: readonly [number, number, number]
    readonly scale: readonly [number, number]
    readonly intensity: number
  }
) {
  const aim = useCallback((mesh: THREE.Mesh | null) => mesh?.lookAt(0, 0, 0), [])
  return (
    <mesh ref={aim} position={position}>
      <planeGeometry args={scale} />
      <meshStandardMaterial color="#000" emissive="#ffffff" emissiveIntensity={intensity} />
    </mesh>
  )
}

/**
 * The studio's ambient light: a soft dome, bright overhead and falling to black below the horizon, so metal always
 * has a gradient to reflect, as it would in a real room.
 */
function Studio() {
  const dome = useMemo(() => {
    const texture = new GradientEquirectTexture()
    texture.topColor.set("#3e3e40")
    texture.bottomColor.set("#000000")
    texture.exponent = 2.4
    texture.update()
    return texture
  }, [])
  return <primitive object={dome} attach="environment" />
}

/** A curved charcoal sweep behind and under the subject, like a studio backdrop. */
function Sweep() {
  return (
    <mesh position={[0, 0, -14]}>
      <planeGeometry args={[80, 60]} />
      <meshStandardMaterial color="#0c0c0d" roughness={0.95} />
    </mesh>
  )
}

export type ArtLight = "top" | "left" | "right"

export interface ArtStageProps {
  readonly camera: ArtCameraProps
  /** Where the key light falls from. */
  readonly light?: ArtLight
  readonly samples?: number
  readonly onComplete?: () => void
  readonly className?: string
  readonly children: ReactNode
}

const KEYS: Record<ArtLight, readonly [number, number, number]> = {
  top: [-1, 9, 3],
  left: [-7, 6, 6],
  right: [7, 6, 6]
}

export function ArtStage({ camera, children, className, light = "top", onComplete, samples = 256 }: ArtStageProps) {
  const key = KEYS[light]
  return (
    <div className={className}>
      <Canvas
        dpr={1}
        gl={async (props) => {
          const renderer = new WebGPURenderer({ ...(props as object), antialias: true })
          await renderer.init()
          renderer.toneMapping = THREE.ACESFilmicToneMapping
          renderer.toneMappingExposure = 1
          return renderer
        }}
      >
        <color attach="background" args={["#050506"]} />
        <ArtCamera {...camera} />
        <WebGPUPathTracer maxBounces={6} maxSamples={samples} {...(onComplete === undefined ? {} : { onComplete })}>
          <Studio />
          <Softbox position={key} scale={[10, 10]} intensity={9} />
          <Softbox position={[18, 3, -6]} scale={[1.2, 16]} intensity={6} />
          <Sweep />
          {children}
        </WebGPUPathTracer>
      </Canvas>
    </div>
  )
}
