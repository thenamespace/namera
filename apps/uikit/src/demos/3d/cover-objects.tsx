import { SegmentedControl, SegmentedControlItem } from "@namera-ai/ui/components/ui/segmented-control"
import { ChromeGlyphStage, type GlyphFinish } from "@namera-ai/ui/three/chrome-glyph"
import { useEffect, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"
import {
  COVER_OBJECT_GROUPS,
  COVER_OBJECTS,
  type CoverObject,
  coverObjectName,
  coverObjectSvg
} from "../../features/objects/cover-objects.ts"

export const meta = {
  title: "Cover objects",
  description:
    "Greyscale chrome objects for editorial art on charcoal: blog covers, banners, posts. Extruded from Phosphor's filled icons, rendered to stills."
}

function useSvg(name: CoverObject) {
  const [svg, setSvg] = useState<string>()
  useEffect(() => {
    let live = true
    void coverObjectSvg(name).then((source) => live && setSvg(source))
    return () => {
      live = false
    }
  }, [name])
  return svg
}

/** `?render=<name>&finish=…`: the object alone at 900 px on black, for the still renderer to capture. */
function RenderOnly({ name, finish }: { readonly name: CoverObject; readonly finish: GlyphFinish }) {
  const svg = useSvg(name)
  return (
    <div id="cover-object-render" className="fixed top-0 left-0 z-50 size-[900px] bg-black">
      {svg !== undefined && <ChromeGlyphStage svg={svg} finish={finish} className="size-full" />}
    </div>
  )
}

export default function CoverObjectsDemo() {
  const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search)
  const render = params.get("render")
  const [name, setName] = useState<CoverObject>("shield-check")
  const [finish, setFinish] = useState<GlyphFinish>("graphite")
  const svg = useSvg(name)
  if (render !== null && COVER_OBJECTS.includes(render as CoverObject)) {
    return (
      <RenderOnly name={render as CoverObject} finish={(params.get("finish") as GlyphFinish | null) ?? "graphite"} />
    )
  }
  return (
    <div className="grid gap-16">
      <Preview className="grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="aspect-square w-full max-w-[460px] justify-self-center bg-[radial-gradient(60%_60%_at_50%_40%,#17171a,#08080a)]">
          {svg !== undefined && (
            <ChromeGlyphStage key={`${name}${finish}`} svg={svg} finish={finish} className="size-full" />
          )}
        </div>
        <div className="grid content-center justify-items-start gap-4">
          <span className="font-mono text-label text-fg-3 uppercase tabular-nums">
            {String(COVER_OBJECTS.indexOf(name) + 1).padStart(2, "0")} / {COVER_OBJECTS.length}
          </span>
          <h2 className="m-0 font-display text-[44px] leading-none text-fg-1">{coverObjectName(name)}</h2>
          <SegmentedControl
            aria-label="Finish"
            size="sm"
            value={finish}
            onValueChange={(value) => setFinish(value as GlyphFinish)}
          >
            <SegmentedControlItem value="graphite">Graphite</SegmentedControlItem>
            <SegmentedControlItem value="chrome">Chrome</SegmentedControlItem>
            <SegmentedControlItem value="glass">Glass</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </Preview>

      {Object.entries(COVER_OBJECT_GROUPS).map(([group, names]) => (
        <Preview key={group} label={group} className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2">
          {names.map((item) => (
            <button
              key={item}
              type="button"
              title={coverObjectName(item)}
              aria-label={coverObjectName(item)}
              aria-pressed={item === name}
              onClick={() => setName(item)}
              className="grid cursor-pointer justify-items-center gap-1 rounded-2xl p-2 transition-shadow aria-pressed:shadow-[inset_0_0_0_1px_var(--line-3)] focus-visible:focus-ring"
            >
              <img
                src={`/cover-objects/${item}.webp`}
                alt=""
                width={88}
                height={88}
                loading="lazy"
                className="aspect-square w-full"
              />
              <span className="text-[11.5px] text-fg-3">{coverObjectName(item)}</span>
            </button>
          ))}
        </Preview>
      ))}
    </div>
  )
}
