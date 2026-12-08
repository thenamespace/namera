import { Environment, Lightformer } from "@react-three/drei"

export interface StudioProps {
  /** Colour of the bounce light from below. */
  readonly tint?: string
  readonly bounce?: number
  readonly resolution?: number
  readonly frames?: number
}

/**
 * The Namera studio: a wide softbox overhead, a key strip on the left, a cool fill strip, a dim
 * back wall, and one tinted bounce from below. No coloured strips: smoked faces are mirrors and
 * would pick them up; the iridescent edge comes from the materials' thin-film term instead.
 */
export function Studio({ bounce = 3, frames = 1, resolution = 256, tint = "#8f7dff" }: StudioProps) {
  return (
    <Environment resolution={resolution} frames={frames}>
      {/* overhead softbox: the long highlight across tops of bevels */}
      <Lightformer form="rect" intensity={4.2} position={[0, 6, 1.5]} rotation-x={Math.PI / 2} scale={[9, 2.4, 1]} />
      {/* key strip, left */}
      <Lightformer form="rect" intensity={3} position={[-5.5, 1.5, 2.5]} rotation-y={Math.PI / 2} scale={[0.7, 9, 1]} />
      {/* fill strip, right, cool */}
      <Lightformer
        form="rect"
        color="#cfe6ff"
        intensity={1.4}
        position={[5.5, 1, 1]}
        rotation-y={-Math.PI / 2}
        scale={[0.45, 9, 1]}
      />
      {/* frontal ring: the specular "eye" on glossy faces */}
      <Lightformer form="ring" intensity={1.2} position={[2.6, 2.6, 7]} scale={1.2} />
      {/* soft front fill so smoked faces never go dead */}
      <Lightformer form="rect" intensity={0.35} position={[0, 0.5, 9]} scale={[10, 5, 1]} />
      <Lightformer form="rect" intensity={0.4} position={[0, 2, -8]} scale={[12, 2, 1]} />
      {/* tinted bounce from below */}
      <Lightformer
        form="rect"
        color={tint}
        intensity={bounce}
        position={[0, -5, 2.5]}
        rotation-x={-Math.PI / 2}
        scale={[8, 2.5, 1]}
      />
      <Lightformer
        form="rect"
        color={tint}
        intensity={bounce * 0.7}
        position={[0, -2.2, 6]}
        rotation-x={-Math.PI / 6}
        scale={[6, 0.8, 1]}
      />
    </Environment>
  )
}
