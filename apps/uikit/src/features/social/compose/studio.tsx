import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, LinkIcon, RefreshIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { TextMorph } from "@namera-ai/ui/motion/text-morph"
import { memo, useState } from "react"
import { Artboard, Fit } from "../artboard.tsx"
import { Zone, ZoneSwitch } from "../zones.tsx"
import { fieldIds } from "./art-library.ts"
import { type Composition, decodeComposition, encodeComposition } from "./composition.ts"
import { EditorPanel } from "./editor-panel.tsx"
import { Scene } from "./scene.tsx"

/** A crop or safe area a platform puts over the format, in artboard px. */
export interface FormatZone {
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
  readonly label: string
  readonly tone?: "active" | "deny"
  readonly round?: boolean
}

export interface Format {
  readonly id: string
  readonly name: string
  readonly w: number
  readonly h: number
  readonly note?: string
  readonly zones?: ReadonlyArray<FormatZone>
}

export interface Preset {
  readonly name: string
  /** The format it was made for; it opens in that format. */
  readonly format: string
  readonly composition: Composition
}

interface Loaded {
  readonly format: string
  readonly composition: Composition
  /** What Reset returns to: the preset or link this design was opened from. */
  readonly origin: Composition
}

function initial(formats: ReadonlyArray<Format>, presets: ReadonlyArray<Preset>): Loaded {
  const first = presets[0]
  if (first === undefined) throw new Error("A studio needs at least one preset")
  const fallback = { format: first.format, composition: first.composition, origin: first.composition }
  if (typeof location === "undefined") return fallback
  const params = new URLSearchParams(location.search)
  const encoded = params.get("d")
  const decoded = encoded === null ? undefined : decodeComposition(encoded)
  if (decoded === undefined) return fallback
  const format = formats.some((f) => f.id === params.get("f")) ? params.get("f") ?? first.format : first.format
  return { format, composition: decoded, origin: decoded }
}

const slug = (text: string) =>
  text.replace(/\*/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48)

const random = (min: number, max: number) => min + Math.random() * (max - min)

/** A new take on the ground: another field, framed, lit and stepped differently. Text and object stay. */
function randomisePattern(composition: Composition): Composition {
  const fields = fieldIds()
  const field = fields[Math.floor(Math.random() * fields.length)] ?? ""
  return {
    ...composition,
    backdrop: {
      ...composition.backdrop,
      field,
      fieldX: Math.round(random(15, 85)),
      fieldY: Math.round(random(15, 85)),
      fieldScale: Number(random(1, 1.8).toFixed(2)),
      blur: Math.random() < 0.4 ? Number(random(2, 6).toFixed(1)) : 0,
      beamAngle: Math.round(random(-40, 40)),
      beamX: Math.round(random(20, 80)),
      seed: Math.floor(Math.random() * 100_000)
    }
  }
}

/** A preset's thumbnail; memoised, as it never changes while the editor re-renders on every slider tick. */
const PresetCard = memo(function PresetCard(
  { preset, format, active, onLoad }: {
    readonly preset: Preset
    readonly format: Format
    readonly active: boolean
    readonly onLoad: (preset: Preset) => void
  }
) {
  return (
    <button
      type="button"
      onClick={() => onLoad(preset)}
      aria-pressed={active}
      aria-label={`${preset.name}, ${format.name}`}
      className="group grid cursor-pointer gap-2.5 text-left focus-visible:outline-none"
    >
      <span
        className={cn(
          "block overflow-hidden rounded-xl shadow-hairline transition-shadow duration-(--duration-base)",
          "group-hover:shadow-[0_0_0_1px_var(--line-3)] group-focus-visible:focus-ring",
          active && "shadow-[0_0_0_1.5px_var(--fg-1)]!"
        )}
      >
        <Fit w={format.w} h={format.h}>
          <Scene composition={preset.composition} w={format.w} h={format.h} />
        </Fit>
      </span>
      <span className="flex items-baseline gap-2 px-0.5">
        <span className="text-[13px] font-medium text-fg-1">{preset.name}</span>
        <span className="font-mono text-[11.5px] text-fg-3 tabular-nums">{format.name}</span>
      </span>
    </button>
  )
})

/**
 * A live artboard with every control beside it and a gallery of presets below. Edits are live; Copy link puts the
 * whole design in the URL, so a link reopens it exactly.
 */
export function Studio(
  { formats, presets, file }: {
    readonly formats: ReadonlyArray<Format>
    readonly presets: ReadonlyArray<Preset>
    /** Export file name prefix, e.g. "namera-blog". */
    readonly file: string
  }
) {
  const [state, setState] = useState(() => initial(formats, presets))
  const [zones, setZones] = useState(true)
  const [linked, setLinked] = useState(false)
  const format = formats.find((f) => f.id === state.format) ?? formats[0]
  if (format === undefined) throw new Error("A studio needs at least one format")
  const { composition } = state
  const set = (next: Composition) => setState({ ...state, composition: next })

  const load = (preset: Preset) => {
    setState({ format: preset.format, composition: preset.composition, origin: preset.composition })
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }
  const copyLink = async () => {
    const url = new URL(location.href)
    url.search = new URLSearchParams({ f: format.id, d: encodeComposition(composition) }).toString()
    history.replaceState(history.state, "", url)
    await navigator.clipboard.writeText(url.toString())
    setLinked(true)
    setTimeout(() => setLinked(false), 1400)
  }

  const tall = format.h > format.w * 0.75
  const hasZones = format.zones !== undefined && format.zones.length > 0
  return (
    <div className="grid gap-16">
      <section id="studio" className="grid scroll-mt-6 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="grid min-w-0 gap-4 lg:sticky lg:top-6">
          {formats.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {formats.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={f.id === format.id}
                  onClick={() => setState({ ...state, format: f.id })}
                  className={cn(
                    "inline-flex cursor-pointer items-baseline gap-2 rounded-full px-3 py-1.5 text-[12.5px] leading-none transition-colors focus-visible:focus-ring",
                    f.id === format.id ? "bg-fg-1 text-ink-0" : "text-fg-2 shadow-hairline hover:text-fg-1"
                  )}
                >
                  {f.name}
                  <span className="font-mono text-[11px] opacity-60 tabular-nums">{f.w}×{f.h}</span>
                </button>
              ))}
            </div>
          )}
          <Artboard
            name={format.name}
            file={`${file}-${format.id}-${slug(composition.text.title) || "design"}`}
            w={format.w}
            h={format.h}
            {...(format.note === undefined ? {} : { note: format.note })}
            {...(tall ? { max: Math.round((560 * format.w) / format.h) } : {})}
            overlay={hasZones ?
              format.zones?.map((zone) => (
                <Zone
                  key={zone.label}
                  w={format.w}
                  h={format.h}
                  x={zone.x}
                  y={zone.y}
                  zw={zone.w}
                  zh={zone.h}
                  label={zone.label}
                  {...(zone.tone === undefined ? {} : { tone: zone.tone })}
                  {...(zone.round === undefined ? {} : { round: zone.round })}
                  show={zones}
                />
              )) :
              undefined}
          >
            <Scene composition={composition} w={format.w} h={format.h} />
          </Artboard>
          {hasZones && <ZoneSwitch show={zones} onChange={setZones} />}
        </div>

        <aside
          aria-label="Editor"
          className="grid min-w-0 gap-3 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-48px)] lg:overflow-y-auto lg:pr-2 lg:[scrollbar-width:thin]"
        >
          <div className="flex flex-wrap gap-1.5 pb-2">
            <Button size="sm" variant="outline" onClick={() => set(state.origin)}>Reset</Button>
            <Button size="sm" variant="outline" onClick={() => set(randomisePattern(composition))}>
              <Icon icon={RefreshIcon} size={14} />
              Randomize pattern
            </Button>
            <Button size="sm" variant="outline" onClick={() => void copyLink()}>
              <Icon icon={linked ? CheckIcon : LinkIcon} size={14} className={linked ? "text-allow" : undefined} />
              <TextMorph>{linked ? "Copied" : "Copy link"}</TextMorph>
            </Button>
          </div>
          <EditorPanel value={composition} tall={format.h >= format.w * 0.9} onChange={set} />
        </aside>
      </section>

      <section className="grid gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="m-0 font-sans text-title font-medium text-fg-1">Presets</h2>
          <p className="m-0 text-[13px] text-fg-3">Pick one to open it in the editor.</p>
        </div>
        <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {presets.map((preset) => {
            const presetFormat = formats.find((f) => f.id === preset.format) ?? format
            return (
              <PresetCard
                key={preset.name}
                preset={preset}
                format={presetFormat}
                active={state.origin === preset.composition}
                onLoad={load}
              />
            )
          })}
        </div>
      </section>
    </div>
  )
}
