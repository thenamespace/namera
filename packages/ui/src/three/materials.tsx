import type { ThreeElements } from "@react-three/fiber"
import { useMemo } from "react"
import * as THREE from "three"
import { brushed, grainNormal, litRamp, rays } from "./textures.tsx"

/* ---------- Thin-film rim ----------
   Resend's chrome edges run teal → blue → violet → pink as they turn away from the camera.
   An environment alone can't guarantee that on every bevel, so materials add a view-angle
   thin-film term in the fragment shader. Faces that look straight at the camera get none. */
const RIM_GLSL = /* glsl */ `
  {
    float nv = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
    float fr = pow(1.0 - nv, RIM_POWER);
    float h = fract(fr * 1.2 + vViewPosition.y * 0.11 + vViewPosition.x * 0.07 + 0.08);
    vec3 c1 = vec3(0.20, 0.86, 0.78);
    vec3 c2 = vec3(0.24, 0.58, 1.00);
    vec3 c3 = vec3(0.58, 0.46, 1.00);
    vec3 c4 = vec3(1.00, 0.52, 0.80);
    float k = h * 4.0;
    vec3 film = k < 1.0 ? mix(c1, c2, k) : k < 2.0 ? mix(c2, c3, k - 1.0) : k < 3.0 ? mix(c3, c4, k - 2.0) : mix(c4, c1, k - 3.0);
    outgoingLight += film * fr * RIM_STRENGTH;
  }
  #include <opaque_fragment>
`

/** Material props that inject the thin-film rim; spread onto any MeshPhysicalMaterial. */
export interface RimProps {
  readonly onBeforeCompile: (shader: { fragmentShader: string }) => void
  readonly customProgramCacheKey: () => string
}

// One props object per (strength, power), so three.js compiles each variant once and shares the program.
const rimCache = new Map<string, RimProps>()

export function rim(strength: number, power = 2.4): RimProps {
  const key = `rim-${strength}-${power}`
  let props = rimCache.get(key)
  if (props === undefined) {
    props = {
      onBeforeCompile: (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          RIM_GLSL.replace("RIM_POWER", power.toFixed(3)).replace("RIM_STRENGTH", strength.toFixed(3))
        )
      },
      customProgramCacheKey: () => key
    }
    rimCache.set(key, props)
  }
  return props
}

export type PhysicalMaterialProps = ThreeElements["meshPhysicalMaterial"]

export interface ChromeProps extends PhysicalMaterialProps {
  readonly tone?: string
  readonly rough?: number
  /** Thin-film rim strength. */
  readonly film?: number
}

/** Iridescent chrome: bevels, rims, rings. */
export function Chrome({ film = 0.9, rough = 0.12, tone = "#dfe2ea", ...props }: ChromeProps) {
  return (
    <meshPhysicalMaterial
      color={tone}
      metalness={1}
      roughness={rough}
      roughnessMap={brushed()}
      iridescence={0.6}
      iridescenceIOR={1.8}
      iridescenceThicknessMinimum={180}
      iridescenceThicknessMaximum={640}
      clearcoat={0.7}
      clearcoatRoughness={0.06}
      envMapIntensity={2}
      {...rim(film, 2.2)}
      {...props}
    />
  )
}

/** Gunmetal: darker metal for bodies that shouldn't compete with the rim. */
export function Gunmetal({ film = 0.35, rough = 0.3, tone = "#2b2b31", ...props }: ChromeProps) {
  return (
    <meshPhysicalMaterial
      color={tone}
      metalness={1}
      roughness={rough}
      roughnessMap={brushed()}
      clearcoat={0.8}
      clearcoatRoughness={0.12}
      envMapIntensity={1.3}
      {...rim(film, 2.6)}
      {...props}
    />
  )
}

export interface SmokeProps extends PhysicalMaterialProps {
  readonly tint?: string | undefined
  /** 1 is the house level: rays should be felt, not seen first. */
  readonly glow?: number | undefined
}

/** Smoked glass face: dark, glossy, with faint light rays rising from a tinted pool below. */
export function Smoke({ glow = 1, tint = "#8f7dff", ...props }: SmokeProps) {
  const emissive = useMemo(() => new THREE.Color(tint).lerp(new THREE.Color("#ffffff"), 0.28), [tint])
  return (
    <meshPhysicalMaterial
      color="#1a1b22"
      metalness={0.35}
      roughness={0.2}
      clearcoat={1}
      clearcoatRoughness={0.05}
      emissive={emissive}
      emissiveMap={rays()}
      emissiveIntensity={glow * 0.22}
      envMapIntensity={1.1}
      {...rim(0.45, 2.8)}
      {...props}
    />
  )
}

export interface LitProps extends PhysicalMaterialProps {
  readonly tint: string
  readonly intensity?: number
}

/**
 * Lit inlay: the one part of an object that carries the tint as light. Tone-mapped at high
 * intensity so the core rolls off towards white, with a ramp and a clear coat so it reads as
 * light under glass rather than flat paint. Pair it with a <Glow> for bloom.
 */
export function Lit({ intensity = 3, tint, ...props }: LitProps) {
  return (
    <meshPhysicalMaterial
      color="#050506"
      roughness={0.35}
      metalness={0}
      clearcoat={1}
      clearcoatRoughness={0.04}
      emissive={tint}
      emissiveMap={litRamp()}
      emissiveIntensity={intensity * 0.55}
      envMapIntensity={0.7}
      {...props}
    />
  )
}

export interface GlassProps extends PhysicalMaterialProps {
  readonly tint?: string
}

/** Clear glass, faked without transmission so it stays cheap in shared views. */
export function Glass({ opacity = 0.22, tint = "#ffffff", ...props }: GlassProps) {
  return (
    <meshPhysicalMaterial
      color={tint}
      metalness={0.1}
      roughness={0.04}
      clearcoat={1}
      clearcoatRoughness={0.02}
      iridescence={0.8}
      iridescenceIOR={1.5}
      envMapIntensity={2.2}
      transparent
      opacity={opacity}
      depthWrite={false}
      {...rim(1.1, 2)}
      {...props}
    />
  )
}

const GRAIN_SCALE = new THREE.Vector2(0.1, 0.1)

/** Matte black tile body with fine grain. */
export function TileSkin() {
  return (
    <meshPhysicalMaterial
      color="#0e0e11"
      metalness={0.2}
      roughness={0.52}
      normalMap={grainNormal()}
      normalScale={GRAIN_SCALE}
      clearcoat={0.35}
      clearcoatRoughness={0.38}
      envMapIntensity={0.6}
      {...rim(0.08, 3)}
    />
  )
}
