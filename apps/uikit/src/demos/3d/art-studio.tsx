import { ART_FIELDS } from "@namera-ai/ui/art/fields/index"
import { ART_OBJECTS } from "@namera-ai/ui/art/objects/index"
import { ArtStage } from "@namera-ai/ui/art/studio"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  title: "Art library",
  description:
    "Hand-modelled objects and rendered patterns for covers, posts and banners: path-traced on charcoal, saved as stills. Click one to download it."
}

const done = () => {
  ;(window as unknown as { artDone?: boolean }).artDone = true
}

/** `?render=field:<id>` or `?render=object:<id>`, with `samples`: one still filling the window, for the capture script. */
function RenderOnly({ kind, id, samples }: { readonly kind: string; readonly id: string; readonly samples: number }) {
  const field = ART_FIELDS[id]
  if (kind === "field" && field !== undefined) {
    const Field = field.default
    return (
      <ArtStage
        className="fixed inset-0 z-50"
        camera={field.meta.camera ?? { position: [0, 0.4, 17], fStop: 2.2 }}
        light={field.meta.light ?? "top"}
        samples={samples}
        onComplete={done}
      >
        <Field />
      </ArtStage>
    )
  }
  const object = ART_OBJECTS[id]
  if (kind === "object" && object !== undefined) {
    const ArtObject = object.default
    return (
      <ArtStage
        className="fixed inset-0 z-50"
        camera={{ position: [1.2, 0.35, 2.6], fov: 26 }}
        light={object.meta.light ?? "left"}
        samples={samples}
        onComplete={done}
      >
        <group rotation={object.meta.rotation ?? [0.06, -0.38, 0.02]}>
          <ArtObject />
        </group>
      </ArtStage>
    )
  }
  return null
}

function Still(
  { src, name, file, wide = false }: {
    readonly src: string
    readonly name: string
    readonly file: string
    readonly wide?: boolean
  }
) {
  return (
    <a
      href={src}
      download={file}
      title={`Download ${name}`}
      className="group grid gap-2 no-underline"
    >
      <img
        src={src}
        alt=""
        loading="lazy"
        width={wide ? 320 : 200}
        height={wide ? 168 : 200}
        className={`w-full rounded-xl bg-black object-cover shadow-hairline transition-shadow group-hover:shadow-[inset_0_0_0_1px_var(--line-3)] ${
          wide ? "aspect-[1600/840]" : "aspect-square"
        }`}
      />
      <span className="text-[12.5px] text-fg-3 group-hover:text-fg-1">{name}</span>
    </a>
  )
}

const GROUPS = ["Security", "Money", "Agents", "Build", "Moments"] as const

export default function ArtStudioDemo() {
  const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search)
  const [kind = "", id = ""] = (params.get("render") ?? "").split(":")
  if (kind !== "") return <RenderOnly kind={kind} id={id} samples={Number(params.get("samples") ?? 256)} />
  const objects = Object.entries(ART_OBJECTS)
  return (
    <div className="grid gap-16">
      {GROUPS.map((group) => (
        <Preview key={group} label={group} className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-4">
          {objects.filter(([, entry]) =>
            entry.meta.group === group
          ).map(([objectId, entry]) => (
            <Still
              key={objectId}
              src={`/art/objects/${objectId}.webp`}
              name={entry.meta.name}
              file={`namera-${objectId}.webp`}
            />
          ))}
        </Preview>
      ))}
      <Preview label="Patterns" className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
        {Object.entries(ART_FIELDS).map(([fieldId, entry]) => (
          <Still
            key={fieldId}
            src={`/art/fields/${fieldId}.webp`}
            name={entry.meta.name}
            file={`namera-pattern-${fieldId}.webp`}
            wide
          />
        ))}
      </Preview>
    </div>
  )
}
