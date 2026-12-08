import { Environment, Lightformer } from "@react-three/drei"
import { Canvas, type ThreeElements } from "@react-three/fiber"
import { useMemo } from "react"
import * as THREE from "three"
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js"
import { brushed } from "./textures.tsx"

/** How a chrome glyph is finished: all polished metal, dark gunmetal faces with chrome edges, or smoked glass faces. */
export type GlyphFinish = "chrome" | "graphite" | "glass"

/** The filled shapes of an SVG, centred and scaled to one unit tall, y up. */
function svgShapes(svg: string): Array<THREE.Shape> {
  const data = new SVGLoader().parse(svg)
  const shapes = data.paths.flatMap((path) => SVGLoader.createShapes(path))
  const box = new THREE.Box2()
  for (const shape of shapes) for (const point of shape.getPoints(8)) box.expandByPoint(point)
  const size = box.getSize(new THREE.Vector2())
  const centre = box.getCenter(new THREE.Vector2())
  const scale = 1 / Math.max(size.x, size.y)
  const place = (point: THREE.Vector2) => point.set((point.x - centre.x) * scale, -(point.y - centre.y) * scale)
  return shapes.map((shape) => {
    // Flipping y reverses winding; rebuilding from points keeps outlines and holes the right way round.
    const outer = new THREE.Shape(shape.getPoints(48).map(place).reverse())
    outer.holes = shape.holes.map((hole) => new THREE.Path(hole.getPoints(48).map(place).reverse()))
    return outer
  })
}

/** The rim's width around the face plate, in glyph heights: narrow enough for an icon's thinnest strokes. */
const RIM = 0.018

/** Polished chrome: the rim and the sides. */
function Polished({ attach }: { readonly attach: string }) {
  return (
    <meshPhysicalMaterial
      attach={attach}
      color="#dfe1e6"
      metalness={1}
      roughness={0.12}
      clearcoat={0.8}
      clearcoatRoughness={0.05}
      envMapIntensity={2.2}
    />
  )
}

function Face({ finish }: { readonly finish: GlyphFinish }) {
  if (finish === "chrome") {
    return (
      <meshPhysicalMaterial
        attach="material-0"
        color="#b9bcc2"
        metalness={1}
        roughness={0.5}
        roughnessMap={brushed()}
        clearcoat={0.5}
        clearcoatRoughness={0.15}
        envMapIntensity={1.5}
      />
    )
  }
  if (finish === "glass") {
    return (
      <meshPhysicalMaterial
        attach="material-0"
        color="#1c1d22"
        metalness={0.3}
        roughness={0.12}
        clearcoat={1}
        clearcoatRoughness={0.03}
        envMapIntensity={1.4}
      />
    )
  }
  return (
    <meshPhysicalMaterial
      attach="material-0"
      color="#4a4c53"
      metalness={0.75}
      roughness={0.38}
      roughnessMap={brushed()}
      clearcoat={0.4}
      clearcoatRoughness={0.2}
      envMapIntensity={1.2}
    />
  )
}

export interface ChromeGlyphProps extends Omit<ThreeElements["group"], "children"> {
  /** An SVG document with filled paths; holes in the paths are kept. */
  readonly svg: string
  readonly finish?: GlyphFinish
  /** Extrusion depth and bevel, in glyph heights. */
  readonly depth?: number
  readonly bevel?: number
}

/**
 * Any filled SVG as a solid 3D object in greyscale: extruded, with a polished chrome bevel and a face finished in
 * chrome, gunmetal or smoked glass. For editorial art (blog covers) that sits on charcoal, not for product UI.
 */
export function ChromeGlyph({ bevel = 0.05, depth = 0.24, finish = "chrome", svg, ...props }: ChromeGlyphProps) {
  const [body, face] = useMemo(() => {
    const shapes = svgShapes(svg)
    const solid = new THREE.ExtrudeGeometry(shapes, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel * 0.85,
      bevelSegments: 10,
      curveSegments: 24
    })
    solid.translate(0, 0, -depth / 2)
    // The face plate: the same outline pulled in by the rim's width, a thin bevelled slab laid on the front, so a
    // polished rim frames a brushed face, as on a machined badge.
    const plate = new THREE.ExtrudeGeometry(shapes, {
      depth: 0.01,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelOffset: -RIM,
      bevelSegments: 6,
      curveSegments: 24
    })
    plate.translate(0, 0, depth / 2 + bevel - 0.012)
    return [solid, plate]
  }, [svg, depth, bevel])
  return (
    <group {...props}>
      <mesh geometry={body}>
        <Polished attach="material-0" />
        <Polished attach="material-1" />
      </mesh>
      <mesh geometry={face}>
        <Face finish={finish} />
        <meshPhysicalMaterial
          attach="material-1"
          color="#5b5e65"
          metalness={1}
          roughness={0.22}
          envMapIntensity={1.6}
        />
      </mesh>
    </group>
  )
}

export interface ChromeGlyphStageProps {
  readonly svg: string
  readonly finish?: GlyphFinish
  /** Turn about the vertical axis, radians; the default is a three-quarter view. */
  readonly turn?: number
  readonly className?: string
}

/**
 * One chrome glyph in its own transparent canvas, lit by the greyscale studio: a soft key from the top left, a rim
 * strip behind on the right, a dim fill. Keeps its drawing buffer so a frame can be taken for a still.
 */
export function ChromeGlyphStage({ className, finish = "chrome", svg, turn = -0.5 }: ChromeGlyphStageProps) {
  return (
    <div className={className}>
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 26, position: [0, 0.35, 4.2] }}
        gl={{
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05
        }}
      >
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={6} position={[-4, 4, 3]} rotation-y={Math.PI / 5} scale={[5, 4, 1]} />
          <Lightformer
            form="rect"
            intensity={3}
            position={[5, 1, -2]}
            rotation-y={-Math.PI / 2.4}
            scale={[0.6, 8, 1]}
          />
          <Lightformer form="rect" intensity={1.4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={0.35} position={[0, -1, 7]} scale={[10, 4, 1]} />
          {
            /* The faces mirror the front left at a three-quarter turn: a large softbox there lights them, brighter at
              the top, so each face carries the soft light-to-dark sweep of a studio product shot. */
          }
          <Lightformer
            form="rect"
            intensity={1.9}
            position={[-4.5, 2.6, 3.5]}
            rotation-y={Math.PI / 3.2}
            scale={[4, 2.4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.18}
            position={[-4.8, -1.4, 3.2]}
            rotation-y={Math.PI / 3.2}
            scale={[5, 3, 1]}
          />
          {/* A broad softbox above and in front. */}
          <Lightformer form="rect" intensity={2.2} position={[-1, 3, 6]} rotation-x={-Math.PI / 5} scale={[9, 5, 1]} />
        </Environment>
        <directionalLight position={[-3, 4, 5]} intensity={1.6} />
        <directionalLight position={[4, -1, 3]} intensity={0.35} />
        <ambientLight intensity={0.12} />
        <ChromeGlyph svg={svg} finish={finish} rotation={[0.18, turn, 0]} />
      </Canvas>
    </div>
  )
}
