import { IconTile } from "@namera-ai/ui/three/icon-tile"
import { MaterialSwatch, type SwatchMaterial } from "@namera-ai/ui/three/material-swatch"
import { OBJECT_KINDS, type ObjectKind, OBJECTS } from "@namera-ai/ui/three/objects"
import { useState } from "react"
import { CaptureActions } from "../../features/assets/capture-actions.tsx"
import { Preview } from "../../features/docs/preview.tsx"
import { useObjectRender } from "../../features/objects/object-render.tsx"

export const meta = {
  description:
    "One object per idea: matte tile, smoked glass, iridescent chrome, one tinted light. Copy or download any as a PNG."
}

const BARE: ReadonlyArray<ObjectKind> = ["key", "policy", "account", "agent"]

const RECIPE: ReadonlyArray<readonly [SwatchMaterial, string, string, string]> = [
  ["tile", "Tile", "#0e0e11 · rough .52 · grain normal .1", "Squircle, bevel .16"],
  ["smoke", "Smoked glass", "#1a1b22 · clearcoat 1 · rays × tint .22", "Faces"],
  ["chrome", "Chrome", "metal 1 · rough .12 · thin-film rim .9", "Bevels, rims"],
  ["lit", "Lit inlay", "emissive tint × ramp · tone-mapped", "One per object, plus glow"]
]

export default function ObjectsDemo() {
  const [kind, setKind] = useState<ObjectKind>("account")
  const index = OBJECT_KINDS.indexOf(kind)
  const object = OBJECTS[kind]
  const [render, stage] = useObjectRender()
  return (
    <div className="grid gap-16">
      {stage}
      <Preview className="grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="grid place-items-center">
          <IconTile kind={kind} size={360} interactive />
        </div>
        <div className="grid justify-items-start gap-3.5">
          <span className="font-mono text-label text-fg-3 uppercase tabular-nums">
            {String(index + 1).padStart(2, "0")} / {OBJECT_KINDS.length}
          </span>
          <h2 className="text-fg-1 m-0 pb-[0.08em] font-display text-[48px] leading-none">{object.name}</h2>
          <span className="inline-flex items-center gap-2 font-mono text-xs text-fg-2">
            <i
              className="size-2 rounded-full"
              style={{ background: object.tint, boxShadow: `0 0 12px ${object.tint}` }}
            />
            {object.tint}
          </span>
          <span className="text-sm text-fg-3">Drag to turn</span>
          <div className="mt-4 grid gap-2">
            {([["Tile", false], ["Object only", true]] as const).map(([label, bare]) => (
              <div key={label} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="w-24 font-mono text-label text-fg-3 uppercase">{label}</span>
                <CaptureActions
                  name={`namera-${kind}${bare ? "-object" : "-tile"}`}
                  png={() =>
                    render(kind, bare)}
                />
              </div>
            ))}
          </div>
        </div>
      </Preview>

      <Preview label="Set" className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2">
        {OBJECT_KINDS.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === kind}
            onClick={() => setKind(k)}
            className="grid cursor-pointer justify-items-center gap-3 rounded-[20px] px-2 pt-[22px] pb-4 shadow-hairline transition-[background,box-shadow] duration-(--duration-base) ease-glide hover:bg-white/2 aria-pressed:shadow-[inset_0_0_0_0.75px_var(--line-3)] focus-visible:outline-none focus-visible:focus-ring"
          >
            <IconTile kind={k} size={120} />
            <span className="font-sans text-[13px] font-medium text-fg-2">{OBJECTS[k].name}</span>
          </button>
        ))}
      </Preview>

      <Preview label="Bare" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BARE.map((k) => (
          <figure key={k} className="m-0 grid justify-items-center gap-1 pt-2 pb-5">
            <IconTile kind={k} size={190} bare />
            <figcaption className="text-sm text-fg-3">{OBJECTS[k].name}</figcaption>
          </figure>
        ))}
      </Preview>

      <Preview label="Recipe" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {RECIPE.map(([material, name, value, use]) => (
          <div
            key={material}
            className="grid content-start justify-items-center gap-3.5 rounded-[20px] px-4 py-5 text-center shadow-hairline"
          >
            <MaterialSwatch material={material} size={112} />
            <span className="text-sm font-medium text-fg-1">{name}</span>
            <span className="font-mono text-[11.5px] leading-normal text-fg-2">{value}</span>
            <span className="text-xs text-fg-3">{use}</span>
          </div>
        ))}
      </Preview>
    </div>
  )
}
