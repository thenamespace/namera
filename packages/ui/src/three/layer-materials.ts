import * as THREE from "three"
import { ADDITIVE } from "./sprites.tsx"

/** Impact ripples each layer remembers; older ones are overwritten in turn. */
export const RIPPLES = 16

/* ---------- A layer: rounded glass with a lit rim, a fine grid, a scan and impact ripples ---------- */

const LAYER_VERT = /* glsl */ `
  varying vec2 vP;
  void main() {
    vP = vec2(position.x, -position.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const LAYER_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uA;
  uniform float uGrid;
  uniform vec2 uSize;
  uniform vec3 uTint;
  uniform vec3 uDeny;
  uniform vec4 uRipples[${RIPPLES}];
  varying vec2 vP;
  float sdRound(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main() {
    float d = sdRound(vP, uSize * 0.5, 0.7);
    if (d > 0.03) discard;
    float edge = exp(-abs(d) * 30.0);
    float inner = smoothstep(0.0, -1.4, d);
    vec2 gp = vP * 1.6;
    vec2 g = abs(fract(gp - 0.5) - 0.5) / fwidth(gp);
    float grid = (1.0 - min(min(g.x, g.y), 1.0)) * inner * uGrid;
    vec3 white = mix(uTint, vec3(1.0), 0.55);
    vec3 col = uTint * (0.045 * inner + grid * 0.05) + white * edge * 0.75;
    float sweep = mod(uTime * 1.6, 26.0) - 13.0;
    col += white * exp(-pow((vP.x + vP.y * 0.4 - sweep) * 0.8, 2.0)) * (0.05 * inner + grid * 0.25 + edge * 0.6);
    for (int i = 0; i < ${RIPPLES}; i++) {
      vec4 r = uRipples[i];
      float age = uTime - r.z;
      if (age < 0.0 || age > 1.8) continue;
      float dist = length(vP - r.xy);
      float fade = 1.0 - age / 1.8;
      float ring = exp(-pow((dist - age * 2.2) * 6.0, 2.0)) * fade * fade;
      float hot = exp(-dist * dist * 14.0) * exp(-age * 6.0);
      vec3 c = r.w > 0.5 ? uDeny : white;
      col += c * (ring * (0.35 + grid * 2.5) + hot * 0.8) * (0.35 + 0.65 * inner);
    }
    col *= mix(0.4, 1.0, smoothstep(-uSize.y * 0.45, uSize.y * 0.3, vP.y));
    gl_FragColor = vec4(col * uA, 1.0);
  }
`

type LayerUniforms = {
  readonly [uniform: string]: THREE.IUniform
  readonly uTime: THREE.IUniform<number>
  readonly uRipples: THREE.IUniform<Array<THREE.Vector4>>
}

export type LayerMaterial = THREE.ShaderMaterial & { uniforms: LayerUniforms }

export interface LayerLook {
  readonly width: number
  readonly depth: number
  readonly tint: string
  readonly deny: string
  /** Overall brightness. */
  readonly alpha: number
  /** Grid strength. */
  readonly grid: number
}

/** Ripple a layer at (x, z), clock time t: violet for an allowed operation, red for a refused one. */
export function makeLayerMaterial({ alpha, deny, depth, grid, tint, width }: LayerLook): LayerMaterial {
  const uniforms: LayerUniforms = {
    uTime: { value: 0 },
    uA: { value: alpha },
    uGrid: { value: grid },
    uSize: { value: new THREE.Vector2(width, depth) },
    uTint: { value: new THREE.Color(tint) },
    uDeny: { value: new THREE.Color(deny) },
    uRipples: { value: Array.from({ length: RIPPLES }, () => new THREE.Vector4(0, 0, -100, 0)) }
  }
  const material = new THREE.ShaderMaterial({
    vertexShader: LAYER_VERT,
    fragmentShader: LAYER_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    ...ADDITIVE
  })
  return Object.assign(material, { uniforms })
}

/* ---------- Canvas textures ---------- */

/** A light streak: transparent tail at the top, a bright head at the bottom. */
export function streakTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 8
  canvas.height = 128
  const g = canvas.getContext("2d")
  if (g !== null) {
    const grd = g.createLinearGradient(0, 0, 0, 128)
    grd.addColorStop(0, "rgba(255,255,255,0)")
    grd.addColorStop(0.85, "rgba(255,255,255,0.55)")
    grd.addColorStop(1, "rgba(255,255,255,1)")
    g.fillStyle = grd
    g.fillRect(0, 0, 8, 128)
  }
  return new THREE.CanvasTexture(canvas)
}

/** A label printed onto a plate, in spaced monospace capitals. Width over height is 8. */
export function labelTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 1024
  canvas.height = 128
  const g = canvas.getContext("2d")
  if (g !== null) {
    g.fillStyle = "#fff"
    g.font = "500 64px 'JetBrains Mono Variable', ui-monospace, Menlo, monospace"
    g.textBaseline = "middle"
    g.letterSpacing = "18px"
    g.fillText(text, 8, 66)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  return texture
}

/** A logo image drawn onto a square canvas with a margin, so vector logos stay sharp at any size. Fills in once loaded. */
export function logoTexture(url: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 256
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  const image = new Image()
  image.onload = () => {
    canvas.getContext("2d")?.drawImage(image, 36, 36, 184, 184)
    texture.needsUpdate = true
  }
  image.src = url
  return texture
}

/** A rounded-square outline with a soft glow, for the lit edge of a tile. Additive. */
export function outlineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 256
  const g = canvas.getContext("2d")
  if (g !== null) {
    g.strokeStyle = "#fff"
    g.shadowColor = "#fff"
    g.shadowBlur = 22
    g.lineWidth = 5
    g.beginPath()
    g.roundRect(18, 18, 220, 220, 34)
    g.stroke()
    g.shadowBlur = 0
    g.lineWidth = 3
    g.stroke()
    g.fillStyle = "rgba(255,255,255,0.08)"
    g.fill()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  return texture
}
