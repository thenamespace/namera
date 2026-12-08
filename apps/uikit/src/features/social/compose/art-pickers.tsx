import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"
import { fieldEntries, fieldStill, objectGroups, objectStill, SURFACES, surfaceStill } from "./art-library.ts"
import { Still } from "./still.tsx"

const tile =
  "relative cursor-pointer overflow-hidden rounded-lg bg-[#08080a] shadow-hairline transition-shadow aria-pressed:shadow-[inset_0_0_0_1.5px_var(--fg-1)] focus-visible:focus-ring"

function NoneTile({ checked, onPick }: { readonly checked: boolean; readonly onPick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      title="None"
      onClick={onPick}
      className={cn(tile, "grid place-items-center text-[11px] text-fg-3")}
    >
      None
    </button>
  )
}

function Grid({ className, children }: { readonly className: string; readonly children: ReactNode }) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      {children}
    </div>
  )
}

/** The registered 3D objects by group, as thumbnails of their stills. */
export function ObjectPicker({ value, onChange }: { readonly value: string; readonly onChange: (id: string) => void }) {
  const groups = objectGroups()
  return (
    <div className="grid max-h-[340px] gap-3.5 overflow-y-auto pr-1">
      <Grid className="grid-cols-5">
        <NoneTile checked={value === ""} onPick={() => onChange("")} />
      </Grid>
      {groups.map(([group, entries]) => (
        <div key={group} className="grid gap-1.5">
          <span className="text-[11.5px] text-fg-4">{group}</span>
          <Grid className="grid-cols-5">
            {entries.map((entry) => (
              <button
                key={entry.id}
                type="button"
                aria-pressed={value === entry.id}
                aria-label={entry.name}
                title={entry.name}
                onClick={() => onChange(entry.id)}
                className={cn(tile, "aspect-square")}
              >
                <Still src={objectStill(entry.id)} name={entry.name} className="absolute inset-0 size-full" />
              </button>
            ))}
          </Grid>
        </div>
      ))}
      {groups.length === 0 && <span className="text-[12px] text-fg-4">No objects registered yet.</span>}
    </div>
  )
}

/** The registered pattern fields, as 16:9 thumbnails. */
export function FieldPicker({ value, onChange }: { readonly value: string; readonly onChange: (id: string) => void }) {
  return (
    <Grid className="max-h-[260px] grid-cols-3 overflow-y-auto pr-1">
      <span className="contents [&>button]:aspect-video">
        <NoneTile checked={value === ""} onPick={() => onChange("")} />
      </span>
      {fieldEntries().map((entry) => (
        <button
          key={entry.id}
          type="button"
          aria-pressed={value === entry.id}
          aria-label={entry.name}
          title={entry.name}
          onClick={() => onChange(entry.id)}
          className={cn(tile, "aspect-video")}
        >
          <Still
            src={fieldStill(entry.id)}
            name={entry.name}
            className="absolute inset-0 size-full rounded-none object-cover"
          />
        </button>
      ))}
    </Grid>
  )
}

export function SurfacePicker(
  { value, onChange }: { readonly value: string; readonly onChange: (id: string) => void }
) {
  return (
    <Grid className="max-h-[200px] grid-cols-3 overflow-y-auto pr-1">
      <span className="contents [&>button]:aspect-video">
        <NoneTile checked={value === ""} onPick={() => onChange("")} />
      </span>
      {SURFACES.map((entry) => (
        <button
          key={entry.id}
          type="button"
          aria-pressed={value === entry.id}
          aria-label={entry.name}
          title={entry.name}
          onClick={() => onChange(entry.id)}
          className={cn(tile, "aspect-video")}
        >
          <Still
            src={surfaceStill(entry.id)}
            name={entry.name}
            className="absolute inset-0 size-full rounded-none object-cover"
          />
        </button>
      ))}
    </Grid>
  )
}
