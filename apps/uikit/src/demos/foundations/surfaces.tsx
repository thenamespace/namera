import { Bands } from "@namera-ai/ui/surfaces/bands"
import { Cells } from "@namera-ai/ui/surfaces/cells"
import { DitherField } from "@namera-ai/ui/surfaces/dither-field"
import { GodRays } from "@namera-ai/ui/surfaces/god-rays"
import { GrainGradient } from "@namera-ai/ui/surfaces/grain-gradient"
import { InkDrops } from "@namera-ai/ui/surfaces/ink-drops"
import { LightPanels } from "@namera-ai/ui/surfaces/light-panels"
import { LiquidMark } from "@namera-ai/ui/surfaces/liquid-mark"
import { MeshGradient } from "@namera-ai/ui/surfaces/mesh-gradient"
import { NeuralField } from "@namera-ai/ui/surfaces/neural-field"
import { NoisePanel } from "@namera-ai/ui/surfaces/noise-panel"
import { PulsingBorder } from "@namera-ai/ui/surfaces/pulsing-border"
import { Silk } from "@namera-ai/ui/surfaces/silk"
import { SmokeRing } from "@namera-ai/ui/surfaces/smoke-ring"
import { Spiral } from "@namera-ai/ui/surfaces/spiral"
import { WaveLines } from "@namera-ai/ui/surfaces/wave-lines"
import { type ReactNode, useRef } from "react"
import { captureFrame } from "../../features/assets/canvas-capture.ts"
import { CaptureActions } from "../../features/assets/capture-actions.tsx"

export const meta = {
  description:
    "Generative surfaces in greyscale, one tint at most, for product to sit on. Each mounts only on screen. Copy a frame as PNG, or record a few seconds as video."
}

const surface = "h-[420px] w-full rounded-[20px] shadow-hairline"

function Surface(
  { name, spec, children }: { readonly name: string; readonly spec: string; readonly children: ReactNode }
) {
  const figure = useRef<HTMLElement>(null)
  // The shader mounts only on screen, so the canvas is looked up when an export starts.
  const canvas = () => figure.current?.querySelector("canvas") ?? null
  const file = `namera-surface-${name.toLowerCase()}`
  return (
    <figure ref={figure} className="m-0 grid gap-3">
      {children}
      <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 text-[13px]">
        <span className="flex items-baseline gap-3">
          <span className="text-fg-1">{name}</span>
          <span className="font-mono text-[11px] text-fg-3">{spec}</span>
        </span>
        <CaptureActions
          name={file}
          canvas={canvas}
          png={() => {
            const element = canvas()
            if (element === null) return Promise.reject(new Error("Scroll the surface into view first"))
            return captureFrame(element)
          }}
        />
      </figcaption>
    </figure>
  )
}

/** The surfaces the social editor can lay behind a composition, by the still's file name. */
const STILLS = {
  "grain-gradient": GrainGradient,
  "mesh-gradient": MeshGradient,
  "dither-field": DitherField,
  "god-rays": GodRays,
  silk: Silk,
  "light-panels": LightPanels,
  "smoke-ring": SmokeRing,
  "neural-field": NeuralField,
  bands: Bands,
  "wave-lines": WaveLines,
  cells: Cells,
  "ink-drops": InkDrops,
  spiral: Spiral
} as const

export default function SurfacesDemo() {
  // `?render=<still>`: one surface filling the window, still, for the capture script.
  const still = new URLSearchParams(typeof location === "undefined" ? "" : location.search).get("render")
  if (still !== null && still in STILLS) {
    const Still = STILLS[still as keyof typeof STILLS]
    return <Still className="fixed inset-0 z-50" />
  }
  return (
    <div className="flex flex-col gap-10">
      <Surface name="NoisePanel" spec="dithered warp · shaded for a card on top">
        <NoisePanel className={`${surface} min-h-0`} />
      </Surface>
      <Surface name="GrainGradient" spec="corners · noise .4">
        <GrainGradient className={surface} />
      </Surface>
      <Surface name="MeshGradient" spec="ink ramp · swirl .35">
        <MeshGradient className={surface} />
      </Surface>
      <Surface name="DitherField" spec="8×8 bayer · the mark's bars">
        <DitherField className={surface} />
      </Surface>
      <Surface name="LiquidMark" spec="MARK_PATHS · liquid metal">
        <LiquidMark className={surface} label="Namera" />
      </Surface>
      <Surface name="GodRays" spec="one tint · violet bloom">
        <GodRays className={surface} />
      </Surface>
      <Surface name="Silk" spec="warp · folded edges · ink to grey">
        <Silk className={surface} />
      </Surface>
      <Surface name="LightPanels" spec="colour panels · sheets of grey light">
        <LightPanels className={surface} />
      </Surface>
      <Surface name="SmokeRing" spec="noise ring · room for one object">
        <SmokeRing className={surface} />
      </Surface>
      <Surface name="NeuralField" spec="neuro noise · blue mid tone">
        <NeuralField className={surface} />
      </Surface>
      <Surface name="Bands" spec="swirl · five soft bands">
        <Bands className={surface} />
      </Surface>
      <Surface name="WaveLines" spec="waves · fine contour lines, static">
        <WaveLines className={surface} />
      </Surface>
      <Surface name="Cells" spec="voronoi · hairline gaps">
        <Cells className={surface} />
      </Surface>
      <Surface name="InkDrops" spec="metaballs · fourteen drops">
        <InkDrops className={surface} />
      </Surface>
      <Surface name="Spiral" spec="tapered stroke · slow turn">
        <Spiral className={surface} />
      </Surface>
      <Surface name="PulsingBorder" spec="tone active · agent is acting">
        <PulsingBorder className={surface} />
      </Surface>
    </div>
  )
}
