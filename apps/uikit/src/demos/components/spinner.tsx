import { ProgressRing, Spinner } from "@namera-ai/ui/components/ui/spinner"
import { useEffect, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "The mark's three bars, breathing, shown after 300ms. A ring when the steps are known."
}

function Deploying() {
  const [value, setValue] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setValue((v) => (v >= 100 ? 0 : Math.min(100, v + 4))), 160)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="flex items-center gap-3.5 rounded-2xl bg-ink-2 p-3.5 pr-[18px] shadow-hairline">
      <ProgressRing value={value} size={56} aria-label="Deploying account" />
      <div className="grid gap-1">
        <span className="text-sm text-fg-1">{value >= 100 ? "Deployed on 4 chains" : "Deploying account"}</span>
        <span className="font-mono text-xs text-fg-3 tabular-nums">
          {Math.min(4, Math.floor(value / 25))} of 4 chains
        </span>
      </div>
    </div>
  )
}

export default function SpinnerDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Sizes" className="items-end gap-11 text-fg-1">
        {([12, 14, 20, 28, 40] as const).map((size) => (
          <figure key={size} className="m-0 grid justify-items-center gap-3.5">
            <Spinner size={size} delay={0} />
            <figcaption className="font-mono text-[11px] text-fg-4">{size}</figcaption>
          </figure>
        ))}
      </Preview>
      <Preview label="Inline">
        <span className="inline-flex items-center gap-2 text-[13.5px] text-fg-2">
          <Spinner size={12} delay={0} label="Confirming" /> Waiting for 2 confirmations on Base
        </span>
      </Preview>
      <Preview label="Determinate ring" className="gap-10">
        <Deploying />
        <div className="flex gap-3">
          <ProgressRing value={25} size={28} aria-label="Sepolia" />
          <ProgressRing value={70} size={28} aria-label="Base Sepolia" />
          <ProgressRing value={100} size={28} aria-label="Base" />
        </div>
      </Preview>
    </div>
  )
}
