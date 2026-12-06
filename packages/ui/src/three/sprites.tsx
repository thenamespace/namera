import type { ThreeElements } from "@react-three/fiber"
import * as THREE from "three"
import { pool, radial } from "./textures.tsx"

/* ---------- Light sprites ----------
   The stage canvas is transparent over the page. Plain AdditiveBlending also adds alpha, which
   paints black boxes over lighter panels; this keeps the canvas alpha untouched so light is
   added to whatever the page shows underneath. */
export const ADDITIVE = {
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor
} as const

type MeshProps = ThreeElements["mesh"]

export interface GlowProps extends MeshProps {
  readonly tint: string
  readonly size?: number
  readonly opacity?: number
}

/** Fake bloom for lit parts: an additive radial sprite in the tint. */
export function Glow({ opacity = 0.7, size = 1, tint, ...props }: GlowProps) {
  return (
    <mesh renderOrder={2} {...props}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial
        map={radial()}
        color={tint}
        transparent
        opacity={opacity}
        {...ADDITIVE}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

export interface PoolProps {
  readonly tint: string
  readonly z: number
  readonly size?: number
  readonly opacity?: number
}

/** Tinted light pooling along the bottom of the tile face. */
export function Pool({ opacity = 0.5, size = 2.5, tint, z }: PoolProps) {
  return (
    <mesh position-z={z} renderOrder={1}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial
        map={pool()}
        color={tint}
        transparent
        opacity={opacity}
        {...ADDITIVE}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

export interface ShadeProps {
  readonly z: number
  readonly y?: number
  readonly size?: number
  readonly opacity?: number
}

/** Soft contact shadow under an object, on the tile face. */
export function Shade({ opacity = 0.7, size = 1.8, y = -0.12, z }: ShadeProps) {
  return (
    <mesh position={[0, y, z]} renderOrder={0}>
      <planeGeometry args={[size, size * 0.85]} />
      <meshBasicMaterial map={radial()} color="#000" transparent opacity={opacity} depthWrite={false} />
    </mesh>
  )
}

const SWEEP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const SWEEP_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uT;
  uniform float uA;
  uniform vec3 uTint;
  float sdRound(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float m = 1.0 - smoothstep(-0.03, 0.0, sdRound(p, vec2(0.97), 0.52));
    float s = p.x * 0.75 - p.y;
    float band = exp(-pow((s - uT) * 2.6, 2.0)) + 0.45 * exp(-pow((s - uT + 0.42) * 7.0, 2.0));
    gl_FragColor = vec4(mix(vec3(1.0), uTint, 0.4) * band * m * uA, 1.0);
  }
`

export interface SweepUniforms {
  readonly [uniform: string]: THREE.IUniform
  /** Band position; drive it from -2.3 to 2.3. */
  readonly uT: THREE.IUniform<number>
  /** Band strength. */
  readonly uA: THREE.IUniform<number>
  readonly uTint: THREE.IUniform<THREE.Color>
}

export type SweepMaterial = THREE.ShaderMaterial & { uniforms: SweepUniforms }

/** A diagonal light band that crosses the tile face on hover. */
export function makeSweepMaterial(tint: string): SweepMaterial {
  const uniforms: SweepUniforms = { uT: { value: -3 }, uA: { value: 0 }, uTint: { value: new THREE.Color(tint) } }
  const material = new THREE.ShaderMaterial({
    vertexShader: SWEEP_VERT,
    fragmentShader: SWEEP_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    ...ADDITIVE
  })
  return Object.assign(material, { uniforms })
}
