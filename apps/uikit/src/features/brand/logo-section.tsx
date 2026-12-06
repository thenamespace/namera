import { type Lockup, Logo } from "@namera-ai/ui/components/brand/logo"
import { SegmentedControl, SegmentedControlItem } from "@namera-ai/ui/components/ui/segmented-control"
import { useState } from "react"
import { AssetActions } from "../assets/asset-actions.tsx"
import { lockupSvg } from "../assets/export.ts"
import { Preview } from "../docs/preview.tsx"

const LOCKUPS: ReadonlyArray<readonly [name: string, lockup: Lockup, size: number, png: number]> = [
  ["Horizontal", "horizontal", 34, 1200],
  ["Stacked", "stacked", 30, 800],
  ["Mark", "mark", 64, 512],
  ["Wordmark", "wordmark", 36, 1000]
]

const THEMES = {
  light: { label: "Light on dark", fill: "#f2f2f3", tile: "bg-ink-0 text-fg-1" },
  dark: { label: "Dark on light", fill: "#0a0a0b", tile: "bg-[#ededec] text-[#0a0a0b]" }
} as const
type Theme = keyof typeof THEMES

const hatch =
  "outline-[0.75px] outline-dashed outline-fg-3 bg-[repeating-linear-gradient(45deg,rgb(255_255_255/0.06)_0_1px,transparent_1px_5px)]"

/** The mark, the four lockups with copy and download, and clear space. */
export function LogoSection() {
  const [theme, setTheme] = useState<Theme>("light")
  const { fill, tile } = THEMES[theme]
  return (
    <div className="grid gap-6">
      <Preview>
        <Logo lockup="mark" size={132} />
      </Preview>

      <div className="flex items-center justify-between gap-4">
        <h3 className="font-sans text-title text-fg-1">Lockups</h3>
        <SegmentedControl
          aria-label="Colour"
          value={theme}
          onValueChange={(value) => value !== null && setTheme(value as Theme)}
        >
          {(Object.keys(THEMES) as Array<Theme>).map((key) => (
            <SegmentedControlItem key={key} value={key}>{THEMES[key].label}</SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {LOCKUPS.map(([name, lockup, size, png]) => (
          <figure key={lockup} className="m-0 grid gap-3">
            <div
              className={`grid h-48 place-items-center rounded-2xl shadow-hairline transition-colors duration-(--duration-base) ease-glide ${tile}`}
            >
              <Logo lockup={lockup} size={size} className="text-inherit" />
            </div>
            <figcaption className="flex items-center justify-between gap-2">
              <span className="font-mono text-label text-fg-3 uppercase">{name}</span>
              <AssetActions
                name={`namera-${lockup}-${theme}`}
                svg={() => lockupSvg(lockup, fill)}
                pngWidth={png}
              />
            </figcaption>
          </figure>
        ))}
      </div>

      <Preview label="Clear space · one bar height on every side" className="gap-16">
        <Logo lockup="mark" size={80} clearSpace className={hatch} />
        <Logo lockup="horizontal" size={40} clearSpace className={hatch} />
      </Preview>
    </div>
  )
}
