import { View } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import * as THREE from "three"

export interface StageProps {
  /** Element whose pointer events drive the canvas. Defaults to `document.body`. */
  readonly eventSource?: HTMLElement
}

/**
 * One fixed, transparent WebGL canvas for the whole app. Each 3D element on a page is a drei
 * `<View>` that renders into this canvas at its DOM position, so dozens of objects share one
 * context. Mount it once, near the root.
 */
export function Stage({ eventSource }: StageProps) {
  return (
    <Canvas
      eventSource={eventSource ?? document.body}
      eventPrefix="client"
      dpr={[1, 2]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05
      }}
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 2, contain: "strict" }}
    >
      <View.Port />
    </Canvas>
  )
}
