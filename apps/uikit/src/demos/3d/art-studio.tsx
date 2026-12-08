import { ART_FIELDS } from "@namera-ai/ui/art/fields/index"
import { ART_OBJECTS } from "@namera-ai/ui/art/objects/index"
import Mark from "@namera-ai/ui/art/objects/mark"
import { ArtStage, Softbox } from "@namera-ai/ui/art/studio"
import { MarkHero } from "@namera-ai/ui/three/hero"
import { IconTile } from "@namera-ai/ui/three/icon-tile"
import { type ObjectKind, OBJECTS } from "@namera-ai/ui/three/objects"
import { useEffect, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  title: "Art library",
  description:
    "Hand-modelled objects and rendered patterns for covers, posts and banners: path-traced on charcoal, saved as stills. Click one to download it."
}

const done = () => {
  ;(window as unknown as { artDone?: boolean }).artDone = true
}

/**
 * The home hero's render: the mark framed for the right half of the hero, with a dim softbox in front so its gloss
 * faces carry a sheen. `turn` (0 to 1) is one frame of the hero's loop: a slow sway, back where it started at 1.
 */
function HeroRender({ samples, turn }: { readonly samples: number; readonly turn: number }) {
  const angle = turn * Math.PI * 2
  return (
    <ArtStage
      className="fixed inset-0 z-50"
      camera={{ position: [0.1, 0.3, 3.5], fov: 26 }}
      light="left"
      samples={samples}
      onComplete={done}
    >
      <Softbox position={[-5.5, 1.8, 1.2]} scale={[6, 6]} intensity={6} />
      <group rotation={[0.3 + Math.sin(angle) * 0.04, -0.72 + Math.sin(angle) * 0.2, 0.04]}>
        <Mark />
      </group>
    </ArtStage>
  )
}

/**
 * The live hero scene on black, its motion looping every 12 s, for recording as the landing page's video. The capture
 * script steps it with `window.heroTime(seconds)`, one exact point of the loop per frame.
 */
function LiveHero() {
  const [time, setTime] = useState(0)
  useEffect(() => {
    ;(window as unknown as { heroTime?: (seconds: number) => void }).heroTime = setTime
  }, [])
  return (
    <div data-capture="" className="fixed inset-0 z-50 bg-black">
      <MarkHero className="size-full" loop={12} reduce={false} time={time} />
    </div>
  )
}

/** `?render=field:<id>` or `?render=object:<id>`, with `samples`: one still filling the window, for the capture script.
    `?render=hero` with `turn` renders a frame of the home hero; `?render=tile:<kind>` one looping section tile. */
function RenderOnly({ kind, id, samples }: { readonly kind: string; readonly id: string; readonly samples: number }) {
  if (kind === "tile" && id in OBJECTS) {
    // A section tile alone on a transparent page, its idle motion looping, for recording as an animated image.
    return (
      <div data-capture="" className="fixed inset-0 z-50 grid place-items-center">
        <IconTile kind={id as ObjectKind} size={104} idle standalone loop={12} />
      </div>
    )
  }
  if (kind === "live-hero") return <LiveHero />
  if (kind === "hero") {
    return <HeroRender samples={samples} turn={Number(new URLSearchParams(location.search).get("turn") ?? 0)} />
  }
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
