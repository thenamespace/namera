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
  light: { label: "Light on dark", fill: "#f2f2f3", tile: "justify-items-start bg-transparent text-fg-1" },
  // A light ground is the only way to show the dark lockup, so here the tile is part of the specimen.
  dark: { label: "Dark on light", fill: "#0a0a0b", tile: "justify-items-center bg-[#ededec] text-[#0a0a0b]" }
} as const
type Theme = keyof typeof THEMES

const hatch =
  "outline-[0.75px] outline-dashed outline-fg-3 bg-[repeating-linear-gradient(45deg,rgb(255_255_255/0.06)_0_1px,transparent_1px_5px)]"

/** The mark, the four lockups with copy and download, and clear space. */
export function LogoSection() {
  const [theme, setTheme] = useState<Theme>("light")
  const { fill, tile } = THEMES[theme]
  return (
    <div className="grid gap-16">
      <Preview>
        <Logo lockup="mark" size={132} />
      </Preview>

      <section className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="m-0 font-sans text-title font-medium text-fg-1">Lockups</h3>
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
        <div className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {LOCKUPS.map(([name, lockup, size, png]) => (
            <figure key={lockup} className="m-0 grid gap-3">
              <div
                className={`grid h-36 items-center rounded-2xl transition-colors duration-(--duration-base) ease-glide ${tile}`}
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
      </section>

      <Preview label="Clear space, two bar heights on every side" className="gap-16">
        <Logo lockup="mark" size={80} clearSpace className={hatch} />
        <Logo lockup="horizontal" size={40} clearSpace className={hatch} />
      </Preview>
    </div>
  )
}
