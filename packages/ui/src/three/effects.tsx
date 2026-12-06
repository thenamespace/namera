import * as postprocessing from "@react-three/postprocessing"
import type { ReactElement, ReactNode } from "react"

/*
 * @react-three/postprocessing 3.x ships declarations with extensionless relative re-exports, which
 * NodeNext resolution can't follow, so TypeScript sees the module as empty. This file types the
 * effects the 3D system uses (only the props it sets) and is the one place that reads them.
 */

/** Values of postprocessing's `BlendFunction` and `ToneMappingMode` enums (postprocessing 6.x). */
export const BlendFunction = { ADD: 0, NORMAL: 23 } as const
export const ToneMappingMode = { ACES_FILMIC: 6 } as const

interface Effects {
  readonly EffectComposer: (props: { readonly children: ReactNode; readonly multisampling?: number }) => ReactElement
  readonly Bloom: (props: {
    readonly mipmapBlur?: boolean
    readonly intensity?: number
    readonly luminanceThreshold?: number
    readonly luminanceSmoothing?: number
    readonly radius?: number
  }) => ReactElement
  readonly ChromaticAberration: (props: {
    readonly offset?: readonly [number, number]
    readonly radialModulation?: boolean
    readonly modulationOffset?: number
    readonly blendFunction?: number
  }) => ReactElement
  readonly ToneMapping: (props: { readonly mode?: number }) => ReactElement
  readonly Vignette: (props: { readonly offset?: number; readonly darkness?: number }) => ReactElement
  readonly Noise: (props: {
    readonly opacity?: number
    readonly premultiply?: boolean
    readonly blendFunction?: number
  }) => ReactElement
}

const effects = postprocessing as unknown as Effects

export const { Bloom, ChromaticAberration, EffectComposer, Noise, ToneMapping, Vignette } = effects
