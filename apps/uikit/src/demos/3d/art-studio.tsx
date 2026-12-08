import { ART_FIELDS } from "@namera-ai/ui/art/fields/index"
import { ART_OBJECTS } from "@namera-ai/ui/art/objects/index"
import { ArtStage } from "@namera-ai/ui/art/studio"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  title: "Art studio",
  description:
    "Path-traced stills for editorial art: hand-modelled objects and 3D pattern fields on charcoal, rendered once and saved as images."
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

export default function ArtStudioDemo() {
  const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search)
  const [kind = "", id = ""] = (params.get("render") ?? "").split(":")
  if (kind !== "") return <RenderOnly kind={kind} id={id} samples={Number(params.get("samples") ?? 256)} />
  return (
    <Preview>
      <p className="m-0 text-[14px] text-fg-3">
        Open a render with <code>?render=field:spheres</code> or{" "}
        <code>?render=object:shield</code>. Stills land in public/art.
      </p>
    </Preview>
  )
}
