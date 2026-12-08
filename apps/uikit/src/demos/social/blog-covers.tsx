import { Input } from "@namera-ai/ui/components/ui/input"
import { SegmentedControl, SegmentedControlItem } from "@namera-ai/ui/components/ui/segmented-control"
import { Textarea } from "@namera-ai/ui/components/ui/textarea"
import { cn } from "@namera-ai/ui/lib/cn"
import { OBJECT_KINDS, OBJECTS } from "@namera-ai/ui/three/objects"
import { type ReactNode, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"
import { COVER_OBJECT_GROUPS, type CoverObject, coverObjectName } from "../../features/objects/cover-objects.ts"
import { Artboard } from "../../features/social/artboard.tsx"
import {
  BlogCover,
  type BlogCoverProps,
  type CoverArt,
  coverArtSrc,
  type CoverFont,
  type CoverPattern,
  type CoverTemplate
} from "../../features/social/blog-cover.tsx"
import { COVER_PATTERN_IDS, COVER_PATTERNS } from "../../features/social/cover-patterns.ts"

export const meta = {
  description:
    "Dark covers for blog posts, 1200 × 630: one beam of light, a label, a light title and one hero element. Pick a layout, fill it in, download it."
}

const TEMPLATES: ReadonlyArray<readonly [CoverTemplate, string]> = [
  ["object", "Object"],
  ["tile", "Tile"],
  ["headline", "Headline"],
  ["number", "Number"],
  ["interface", "Interface"],
  ["person", "Person"]
]
const PATTERNS: ReadonlyArray<readonly [CoverPattern, string]> = [
  ["none", "None"],
  ...COVER_PATTERN_IDS.map((id) => [id, COVER_PATTERNS[id].name] as const)
]
const LABELS = ["", "Guide", "New", "Product", "Engineering", "Customer", "Community", "Company"] as const

const base: BlogCoverProps = {
  template: "object",
  title: "Agents need *permissions*, not private keys",
  label: "Product",
  font: "serif",
  pattern: "none",
  object: "chrome:key",
  figure: "1,000",
  avatar: "",
  role: ""
}

/** One example per layout, each a kind of post the blog will have. */
const EXAMPLES: ReadonlyArray<BlogCoverProps> = [
  { ...base, pattern: "cylinders" },
  {
    ...base,
    template: "tile",
    title: "Passkeys can own accounts",
    label: "New",
    object: "chrome:fingerprint",
    font: "sans",
    pattern: "fine-grid"
  },
  { ...base, template: "headline", title: "How a grant is *enforced*", label: "Guide", pattern: "squares" },
  { ...base, template: "number", title: "sessions granted", label: "Namera", figure: "10,000", pattern: "spheres" },
  { ...base, template: "interface", title: "Track every *grant*", label: "Engineering", pattern: "grid" },
  { ...base, template: "person", title: "Namera team", label: "", role: "Building the permission layer" }
]

const TEMPLATE_IDS = TEMPLATES.map(([id]) => id)

/** Start from the URL when it names a cover (`?template=…&title=…&label=…&object=…`), else from the first example. */
function initial(): BlogCoverProps {
  const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search)
  const template = params.get("template")
  const object = params.get("object")
  const pattern = params.get("pattern")
  return {
    ...base,
    ...(TEMPLATE_IDS.includes(template as CoverTemplate) ? { template: template as CoverTemplate } : {}),
    ...(object?.startsWith("chrome:") || object?.startsWith("brand:") ? { object: object as CoverArt } : {}),
    ...(PATTERNS.some(([id]) => id === pattern) ? { pattern: pattern as CoverPattern } : {}),
    title: params.get("title") ?? base.title,
    label: params.get("label") ?? base.label
  }
}

const slug = (text: string) => text.replace(/\*/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

function Control({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <span className="font-mono text-label text-fg-3 uppercase">{label}</span>
      {children}
    </div>
  )
}

function Chips<T extends string>(
  { options, value, onChange }: {
    readonly options: ReadonlyArray<readonly [T, string]>
    readonly value: T
    readonly onChange: (value: T) => void
  }
) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={cn(
            "cursor-pointer rounded-full px-3 py-1 text-[13px] transition-colors focus-visible:focus-ring",
            value === id ? "bg-fg-1 text-ink-0" : "text-fg-2 shadow-hairline hover:text-fg-1"
          )}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

export default function BlogCoversDemo() {
  const [cover, setCover] = useState(initial)
  const set = (patch: Partial<BlogCoverProps>) => setCover({ ...cover, ...patch })
  const usesObject = cover.template === "object" || cover.template === "tile"
  return (
    <div className="grid gap-16">
      <Preview label="Make a cover" className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Artboard name="Blog cover" file={`namera-blog-${slug(cover.title) || "cover"}`} w={1200} h={630}>
          <BlogCover {...cover} />
        </Artboard>
        <div className="grid gap-6">
          <Control label="Layout">
            <Chips options={TEMPLATES} value={cover.template} onChange={(template) => set({ template })} />
          </Control>
          <div className="grid gap-2">
            <label htmlFor="cover-title" className="font-mono text-label text-fg-3 uppercase">
              {cover.template === "person" ? "Name" : cover.template === "number" ? "Caption" : "Title"}
            </label>
            <Textarea
              id="cover-title"
              value={cover.title}
              rows={2}
              onChange={(event) => set({ title: event.target.value })}
            />
            <span className="text-[12.5px] text-fg-3">Wrap one word in *asterisks* for italic.</span>
          </div>
          {cover.template === "number" && (
            <div className="grid gap-2">
              <label htmlFor="cover-figure" className="font-mono text-label text-fg-3 uppercase">Figure</label>
              <Input id="cover-figure" value={cover.figure} onChange={(event) => set({ figure: event.target.value })} />
            </div>
          )}
          {cover.template === "person" && (
            <>
              <div className="grid gap-2">
                <label htmlFor="cover-role" className="font-mono text-label text-fg-3 uppercase">Role</label>
                <Input id="cover-role" value={cover.role} onChange={(event) => set({ role: event.target.value })} />
              </div>
              <div className="grid gap-2">
                <label htmlFor="cover-avatar" className="font-mono text-label text-fg-3 uppercase">Photo URL</label>
                <Input
                  id="cover-avatar"
                  value={cover.avatar}
                  placeholder="Empty shows the Namera mark"
                  onChange={(event) => set({ avatar: event.target.value })}
                />
              </div>
            </>
          )}
          {cover.template !== "person" && (
            <Control label="Label">
              <Chips
                options={LABELS.map((text) => [text, text === "" ? "None" : text] as const)}
                value={cover.label as (typeof LABELS)[number]}
                onChange={(label) => set({ label })}
              />
            </Control>
          )}
          {cover.template !== "number" && (
            <Control label="Type">
              <SegmentedControl
                aria-label="Type"
                size="sm"
                className="self-start"
                value={cover.font}
                onValueChange={(font) => set({ font: font as CoverFont })}
              >
                <SegmentedControlItem value="serif">Serif</SegmentedControlItem>
                <SegmentedControlItem value="sans">Sans</SegmentedControlItem>
              </SegmentedControl>
            </Control>
          )}
          <Control label="Pattern">
            <div className="grid max-h-[220px] grid-cols-4 gap-1 overflow-y-auto pr-1">
              {PATTERNS.map(([id, name]) => (
                <button
                  key={id}
                  type="button"
                  title={name}
                  aria-label={name}
                  aria-pressed={cover.pattern === id}
                  onClick={() => set({ pattern: id })}
                  className="relative aspect-[4/3] cursor-pointer overflow-hidden rounded-lg bg-[#08080a] shadow-hairline transition-shadow aria-pressed:shadow-[inset_0_0_0_1.5px_var(--fg-2)] focus-visible:focus-ring"
                >
                  {id === "none" ?
                    <span className="text-[11px] text-fg-3">None</span> :
                    <span aria-hidden="true" className="absolute -inset-1/2" style={COVER_PATTERNS[id].style} />}
                </button>
              ))}
            </div>
          </Control>
          {usesObject && (
            <Control label="Object">
              <div className="grid max-h-[360px] gap-4 overflow-y-auto pr-1">
                {[
                  ...Object.entries(COVER_OBJECT_GROUPS).map(([group, names]) =>
                    [
                      group,
                      names.map((name: CoverObject) => [`chrome:${name}` as CoverArt, coverObjectName(name)] as const)
                    ] as const
                  ),
                  [
                    "Brand",
                    OBJECT_KINDS.map((kind) => [`brand:${kind}` as CoverArt, OBJECTS[kind].name] as const)
                  ] as const
                ].map(([group, items]) => (
                  <div key={group} className="grid gap-1.5">
                    <span className="text-[12px] text-fg-3">{group}</span>
                    <div className="grid grid-cols-6 gap-1">
                      {items.map(([art, name]) => (
                        <button
                          key={art}
                          type="button"
                          title={name}
                          aria-label={name}
                          aria-pressed={cover.object === art}
                          onClick={() => set({ object: art })}
                          className="cursor-pointer rounded-lg p-0.5 transition-shadow aria-pressed:shadow-[inset_0_0_0_1.5px_var(--fg-2)] focus-visible:focus-ring"
                        >
                          <img
                            src={coverArtSrc(art)}
                            alt=""
                            width={44}
                            height={44}
                            loading="lazy"
                            className="aspect-square w-full mix-blend-lighten"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Control>
          )}
        </div>
      </Preview>

      <Preview label="Layouts" className="grid gap-8 md:grid-cols-2">
        {EXAMPLES.map((example) => (
          <Artboard
            key={example.template}
            name={TEMPLATES.find(([id]) => id === example.template)?.[1] ?? example.template}
            file={`namera-blog-${example.template}`}
            w={1200}
            h={630}
          >
            <BlogCover {...example} />
          </Artboard>
        ))}
      </Preview>
    </div>
  )
}
