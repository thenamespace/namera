import type { ThreeElements } from "@react-three/fiber"
import { type ReactNode, useMemo } from "react"
import * as THREE from "three"
import { Chrome, Lit, Smoke } from "./materials.tsx"

function useExtrude(shapes: Array<THREE.Shape>, depth: number, bevel: number, center: boolean) {
  return useMemo(() => {
    const geometry = new THREE.ExtrudeGeometry(shapes, {
      depth,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel * 0.9,
      bevelSegments: 10,
      curveSegments: 48
    })
    if (center) geometry.center()
    else geometry.translate(0, 0, -depth / 2)
    // Map UVs over the glyph's x/y bounds so face textures (rays, ramps) fit the silhouette.
    geometry.computeBoundingBox()
    const box = geometry.boundingBox
    if (box === null) return geometry
    const uv = geometry.getAttribute("uv")
    const position = geometry.getAttribute("position")
    const width = box.max.x - box.min.x
    const height = box.max.y - box.min.y
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (position.getX(i) - box.min.x) / width, (position.getY(i) - box.min.y) / height)
    }
    return geometry
  }, [shapes, depth, bevel, center])
}

export interface GlyphProps extends Omit<ThreeElements["mesh"], "geometry" | "children"> {
  /** Memoise these: a new array rebuilds the geometry. */
  readonly shapes: Array<THREE.Shape>
  readonly depth?: number
  readonly bevel?: number
  readonly tint?: string | undefined
  readonly glow?: number | undefined
  /** Cap material, attached as `material-0`. Defaults to smoked glass. */
  readonly face?: ReactNode
  /** Side and bevel material, attached as `material-1`. Defaults to chrome. */
  readonly edge?: ReactNode
  /** Centre the geometry; otherwise keep the shape's own x/y and centre only the depth. */
  readonly center?: boolean
}

/**
 * An extruded silhouette: smoked-glass faces, chrome bevel.
 * ExtrudeGeometry material groups are [caps, sides+bevel].
 */
export function Glyph(
  { bevel = 0.06, center = true, depth = 0.18, edge, face, glow, shapes, tint, ...props }: GlyphProps
) {
  const geometry = useExtrude(shapes, depth, bevel, center)
  return (
    <mesh geometry={geometry} {...props}>
      {face ?? <Smoke attach="material-0" tint={tint} glow={glow} />}
      {edge ?? <Chrome attach="material-1" />}
    </mesh>
  )
}

export interface LitGlyphProps extends Omit<GlyphProps, "face" | "edge" | "tint" | "glow"> {
  readonly tint: string
  readonly intensity?: number
}

/** A Glyph made entirely of light: the inlay shape used for checks, slashes, strips. */
export function LitGlyph({ bevel = 0.02, depth = 0.05, intensity = 3, tint, ...props }: LitGlyphProps) {
  return (
    <Glyph
      depth={depth}
      bevel={bevel}
      face={<Lit attach="material-0" tint={tint} intensity={intensity} />}
      edge={<Lit attach="material-1" tint={tint} intensity={intensity * 0.55} />}
      {...props}
    />
  )
}
