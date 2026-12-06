import { GlimmScope, type GlimmScopeHandle, type GlimmScopeProps, type Palette } from "glimm/react"
import type { Ref } from "react"

/** `play()` it to run the sweep; see glimm's `GlimmScope`. */
export type SweepHandle = GlimmScopeHandle

/*
 * A cosine palette, colour(t) = a + b·cos(2π(c·t + d)), held near white with a faint cool drift across the band:
 * light, not colour, so it never reads as a state.
 */
const silver: Palette = {
  a: [0.8, 0.81, 0.84],
  b: [0.16, 0.16, 0.16],
  c: [1, 1, 1],
  d: [0, 0.015, 0.04]
}

export interface SweepProps extends GlimmScopeProps {
  readonly ref?: Ref<SweepHandle>
}

/**
 * A light sweep across a box for one-off milestones ("First grant created"), never routine feedback.
 * Give the box a size. Call `ref.current.play({ change })`; the change shows behind the band. Each sweep holds
 * WebGL contexts, so keep a handful on a page. Reduced motion skips the band and applies the change.
 */
export function Sweep(props: SweepProps) {
  return (
    <GlimmScope
      palette={silver}
      brightness={0.85}
      bandTight={12}
      peakAlpha={0.9}
      swellAmount={0.35}
      curve={0.22}
      span={0.8}
      fade={[0.2, 0.75]}
      sweepMs={1800}
      {...props}
    />
  )
}
