import { AppIcon } from "@namera-ai/ui/components/brand/app-icon"
import { useRef } from "react"
import { AssetActions } from "../assets/asset-actions.tsx"
import { elementSvg } from "../assets/export.ts"
import { Preview } from "../docs/preview.tsx"

// Store and platform sizes. Each downloads at its own pixel size; the bevel drops out below 48px.
const LADDER = [
  [180, "iOS · 180"],
  [120, "120"],
  [64, "64"],
  [48, "48"],
  [32, "Favicon · 32"],
  [16, "16"]
] as const

function IconAsset(
  { size, display, label }: { readonly size: number; readonly display: number; readonly label: string }
) {
  const ref = useRef<SVGSVGElement>(null)
  const svg = () => {
    if (ref.current === null) throw new Error("Icon not rendered")
    return elementSvg(ref.current, size)
  }
  return (
    <figure className="m-0 grid gap-3">
      <div className="grid h-56 place-items-center rounded-2xl bg-ink-0 shadow-hairline">
        <AppIcon ref={ref} size={display} shadow={display >= 48} />
      </div>
      <figcaption className="flex items-center justify-between gap-2">
        <span className="font-mono text-label text-fg-3 uppercase tabular-nums">{label}</span>
        <AssetActions name={`namera-app-icon-${size}`} svg={svg} pngWidth={size} />
      </figcaption>
    </figure>
  )
}

/** The app icon master and its size ladder, each with copy and download. */
export function AppIconSection() {
  const hero = useRef<SVGSVGElement>(null)
  return (
    <div className="grid gap-6">
      <Preview>
        <AppIcon ref={hero} size={320} title="Namera" />
      </Preview>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-label text-fg-3 uppercase">Master · 1024</span>
        <AssetActions
          name="namera-app-icon-1024"
          svg={() => {
            if (hero.current === null) throw new Error("Icon not rendered")
            return elementSvg(hero.current, 1024)
          }}
          pngWidth={1024}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LADDER.map(([size, label]) => (
          <IconAsset
            key={size}
            size={size}
            display={Math.min(size, 128)}
            label={label}
          />
        ))}
      </div>
    </div>
  )
}
