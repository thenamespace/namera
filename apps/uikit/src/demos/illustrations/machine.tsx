import { SegmentedControl, SegmentedControlItem } from "@namera-ai/ui/components/ui/segmented-control"
import { type Shot, SHOTS, shotViewBox } from "@namera-ai/ui/illustrations/machine/geometry"
import { IsoMachine, type MachineStage } from "@namera-ai/ui/illustrations/machine/machine"
import { useEffect, useRef, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Namera as a machine in layers. The site scrolls through it a part at a time." }

const STAGES: ReadonlyArray<readonly [stage: MachineStage, label: string]> = [
  [1, "Agents"],
  [2, "Policies"],
  [3, "Account"],
  [4, "Infrastructure"],
  [5, "Chains"],
  [6, "Everything"]
]

const smooth = (k: number) => k * k * (3 - 2 * k)

/** Eases the drawing's viewBox to the stage's shot, as the site's scroll does between stages. */
function useCamera(stage: MachineStage) {
  const drawing = useRef<SVGSVGElement>(null)
  const shot = useRef<Shot>(SHOTS[0]!)
  useEffect(() => {
    const from = shot.current
    const to = SHOTS[stage - 1] ?? from
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const k = smooth(Math.min(1, (now - start) / 900))
      shot.current = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k]
      drawing.current?.setAttribute("viewBox", shotViewBox(shot.current))
      if (k < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [stage])
  return drawing
}

export default function MachineDemo() {
  const [stage, setStage] = useState<MachineStage>(1)
  const drawing = useCamera(stage)
  return (
    <div className="grid gap-16">
      <Preview label="The story" className="flex-col items-stretch gap-6">
        <SegmentedControl
          aria-label="Stage"
          size="sm"
          className="max-w-full self-start overflow-x-auto"
          value={String(stage)}
          onValueChange={(value) => setStage(Number(value) as MachineStage)}
        >
          {STAGES.map(([value, label]) => (
            <SegmentedControlItem key={value} value={String(value)}>{label}</SegmentedControlItem>
          ))}
        </SegmentedControl>
        <IsoMachine ref={drawing} stage={stage} spin className="aspect-[1440/760] h-auto" />
      </Preview>
      <Preview label="Whole" className="block">
        <IsoMachine spin />
      </Preview>
    </div>
  )
}
