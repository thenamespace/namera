import * as THREE from "three"

// Procedural textures are built once per page and shared by every view.
const cache = new Map<string, THREE.Texture>()
function once(key: string, make: () => THREE.Texture): THREE.Texture {
  let texture = cache.get(key)
  if (texture === undefined) {
    texture = make()
    cache.set(key, texture)
  }
  return texture
}

interface CanvasTextureOptions {
  readonly srgb?: boolean
  readonly repeat?: boolean
}

function canvasTexture(
  size: number,
  draw: (g: CanvasRenderingContext2D, size: number) => void,
  { repeat = false, srgb = false }: CanvasTextureOptions = {}
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const g = canvas.getContext("2d")
  if (g !== null) draw(g, size)
  const texture = new THREE.CanvasTexture(canvas)
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace
  if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

/** Fine tangent-space noise for matte, slightly grained surfaces. */
export function grainNormal(): THREE.Texture {
  return once("grain", () => {
    const size = 256
    const data = new Uint8Array(size * size * 4)
    for (let i = 0; i < size * size; i++) {
      data[i * 4] = 128 + (Math.random() - 0.5) * 70
      data[i * 4 + 1] = 128 + (Math.random() - 0.5) * 70
      data[i * 4 + 2] = 255
      data[i * 4 + 3] = 255
    }
    const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(5, 5)
    texture.needsUpdate = true
    return texture
  })
}

/** Brushed streaks for roughness maps. */
export function brushed(): THREE.Texture {
  return once("brushed", () =>
    canvasTexture(512, (g) => {
      g.fillStyle = "rgb(128,128,128)"
      g.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 2400; i++) {
        const v = 80 + Math.random() * 100
        g.fillStyle = `rgba(${v},${v},${v},${0.25 + Math.random() * 0.35})`
        g.fillRect(Math.random() * 512 - 200, Math.random() * 512, 120 + Math.random() * 420, 0.6 + Math.random() * 1.1)
      }
    }, { repeat: true }))
}

/** Perforated metal: round holes on a hex grid, dark in the holes (bump and roughness). Repeats per world unit. */
export function perforated(): THREE.Texture {
  return once("perforated", () => {
    const texture = canvasTexture(256, (g, size) => {
      g.fillStyle = "rgb(210,210,210)"
      g.fillRect(0, 0, size, size)
      const step = size / 16
      g.fillStyle = "rgb(20,20,20)"
      for (let row = 0; row <= 19; row++) {
        for (let col = 0; col <= 16; col++) {
          g.beginPath()
          g.arc(col * step + (row % 2 === 0 ? 0 : step / 2), row * step * 0.866, step * 0.3, 0, Math.PI * 2)
          g.fill()
        }
      }
    }, { repeat: true })
    texture.repeat.set(3, 3)
    return texture
  })
}

/** Sandblasted finish: an even fine grain with sparse bright flecks (bump and roughness). */
export function sandblast(): THREE.Texture {
  return once("sandblast", () => {
    const texture = canvasTexture(512, (g, size) => {
      const image = g.createImageData(size, size)
      for (let i = 0; i < size * size; i++) {
        const v = 110 + Math.random() * 60
        image.data[i * 4] = image.data[i * 4 + 1] = image.data[i * 4 + 2] = v
        image.data[i * 4 + 3] = 255
      }
      g.putImageData(image, 0, 0)
      for (let i = 0; i < 1400; i++) {
        const v = 210 + Math.random() * 45
        g.fillStyle = `rgb(${v},${v},${v})`
        g.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random(), 1 + Math.random())
      }
    }, { repeat: true })
    texture.repeat.set(2, 2)
    return texture
  })
}

/** Fine knurling: a tight diamond cross-hatch, as on a machined grip (bump). */
export function knurl(): THREE.Texture {
  return once("knurl", () => {
    const texture = canvasTexture(128, (g, size) => {
      g.fillStyle = "rgb(128,128,128)"
      g.fillRect(0, 0, size, size)
      g.strokeStyle = "rgb(40,40,40)"
      g.lineWidth = 2.2
      const step = size / 8
      for (let i = -size; i <= size * 2; i += step) {
        g.beginPath()
        g.moveTo(i, 0)
        g.lineTo(i + size, size)
        g.moveTo(i, size)
        g.lineTo(i + size, 0)
        g.stroke()
      }
    }, { repeat: true })
    texture.repeat.set(6, 6)
    return texture
  })
}

/** Soft radial falloff, used for halos (additive) and fake contact shadows (normal blend, black). */
export function radial(): THREE.Texture {
  return once("radial", () =>
    canvasTexture(256, (g) => {
      const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128)
      grd.addColorStop(0, "rgba(255,255,255,1)")
      grd.addColorStop(0.25, "rgba(255,255,255,0.5)")
      grd.addColorStop(0.55, "rgba(255,255,255,0.12)")
      grd.addColorStop(1, "rgba(255,255,255,0)")
      g.fillStyle = grd
      g.fillRect(0, 0, 256, 256)
    }, { srgb: true }))
}

/**
 * Smoked-glass face light (linear, used as an emissive map): faint rays fanning up from a pool of
 * light just below the bottom edge. Bright enough that the rays read.
 */
export function rays(): THREE.Texture {
  return once("rays", () =>
    canvasTexture(512, (g) => {
      g.fillStyle = "#000"
      g.fillRect(0, 0, 512, 512)
      const cx = 256
      const cy = 600
      g.globalCompositeOperation = "lighter"
      for (let i = 0; i < 70; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5
        const w = 0.004 + Math.random() * 0.014
        const v = 10 + Math.random() * 40
        g.fillStyle = `rgb(${v},${v},${v})`
        g.beginPath()
        g.moveTo(cx, cy)
        g.arc(cx, cy, 760, a - w, a + w)
        g.closePath()
        g.fill()
      }
      const glow = g.createRadialGradient(cx, 520, 0, cx, 520, 420)
      glow.addColorStop(0, "rgba(255,255,255,0.75)")
      glow.addColorStop(0.35, "rgba(255,255,255,0.22)")
      glow.addColorStop(1, "rgba(255,255,255,0)")
      g.fillStyle = glow
      g.fillRect(0, 0, 512, 512)
      // A faint sky at the top so the face never goes fully black.
      const sky = g.createLinearGradient(0, 0, 0, 512)
      sky.addColorStop(0, "rgba(255,255,255,0.05)")
      sky.addColorStop(1, "rgba(255,255,255,0)")
      g.fillStyle = sky
      g.fillRect(0, 0, 512, 512)
    }))
}

/** Lit-inlay ramp (linear): a hot core towards the top fading to a deeper edge, so inlays read as light, not paint. */
export function litRamp(): THREE.Texture {
  return once("litRamp", () =>
    canvasTexture(256, (g) => {
      const lin = g.createLinearGradient(0, 0, 0, 256)
      lin.addColorStop(0, "rgb(255,255,255)")
      lin.addColorStop(0.55, "rgb(170,170,170)")
      lin.addColorStop(1, "rgb(95,95,95)")
      g.fillStyle = lin
      g.fillRect(0, 0, 256, 256)
      const core = g.createRadialGradient(100, 80, 0, 100, 80, 190)
      core.addColorStop(0, "rgba(255,255,255,0.6)")
      core.addColorStop(1, "rgba(255,255,255,0)")
      g.globalCompositeOperation = "lighter"
      g.fillStyle = core
      g.fillRect(0, 0, 256, 256)
    }))
}

/**
 * Tile face light: a soft tinted pool along the bottom edge, rising into the face. Additive.
 * The ellipse must fade to zero inside the texture on every side; if it is clipped by the
 * texture edge the light ends in straight lines and the tile's plane shows as a square.
 */
export function pool(): THREE.Texture {
  return once("pool", () =>
    canvasTexture(256, (g) => {
      g.save()
      g.translate(128, 200)
      g.scale(1, 0.42)
      const grd = g.createRadialGradient(0, 0, 0, 0, 0, 118)
      grd.addColorStop(0, "rgba(255,255,255,1)")
      grd.addColorStop(0.3, "rgba(255,255,255,0.42)")
      grd.addColorStop(0.65, "rgba(255,255,255,0.08)")
      grd.addColorStop(1, "rgba(255,255,255,0)")
      g.fillStyle = grd
      g.fillRect(-128, -480, 256, 960)
      g.restore()
    }, { srgb: true }))
}
