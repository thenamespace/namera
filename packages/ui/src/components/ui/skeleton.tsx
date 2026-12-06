import type { CSSProperties, ReactNode } from "react"
import {
  Skeleton as SkulletSkeleton,
  SkeletonBox as SkulletSkeletonBox,
  type SkeletonBoxProps,
  type SkeletonProps,
  type SkulletConfig,
  SkulletProvider
} from "skullet/react"

/** Namera's skeleton look: faint white on ink, a slow shimmer, 6px bars. */
export const skeletonTheme = {
  dark: { base: "rgb(255 255 255 / 0.06)", highlight: "rgb(255 255 255 / 0.09)" },
  light: { base: "rgb(255 255 255 / 0.06)", highlight: "rgb(255 255 255 / 0.09)" },
  animation: "shimmer",
  speed: "slow",
  radius: "6px"
} as const satisfies NonNullable<SkulletConfig["theme"]>

// The same theme as custom properties, so a skeleton outside the provider still matches.
const skeletonVars = {
  "--skullet-base": skeletonTheme.dark.base,
  "--skullet-highlight": skeletonTheme.dark.highlight,
  "--skullet-radius": skeletonTheme.radius
} as CSSProperties

export interface SkeletonProviderProps extends Omit<SkulletConfig, "theme" | "mode"> {
  readonly children: ReactNode
}

/** Sets the Namera skeleton theme and reveal for everything inside. Put it once near the app root. */
export function SkeletonProvider({ children, ...config }: SkeletonProviderProps) {
  return (
    <SkulletProvider mode="dark" theme={skeletonTheme} {...config}>
      {children}
    </SkulletProvider>
  )
}

/**
 * Wrap what you'd render once the data arrives (skullet): while it loads, a skeleton takes exactly that space.
 * Pass `data` + `sample` and render from it, or `loading` with plain children. Give it a `label` to announce.
 */
export function Skeleton<T>(props: SkeletonProps<T>) {
  return <SkulletSkeleton {...props} style={{ ...skeletonVars, ...props.style }} />
}

/** A fixed placeholder block, for content with no sample to measure. Numbers are px. */
export function SkeletonBox({ style, ...props }: SkeletonBoxProps) {
  return <SkulletSkeletonBox {...props} style={{ ...skeletonVars, ...style }} />
}
