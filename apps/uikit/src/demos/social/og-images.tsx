import { ClassicOg } from "../../features/social/classic/og.tsx"
import { pickField, pickObject } from "../../features/social/compose/art-library.ts"
import { compose } from "../../features/social/compose/composition.ts"
import { type Format, type Preset, Studio } from "../../features/social/compose/studio.tsx"
import { Section } from "../../features/social/section.tsx"

export const meta = {
  description: "1200 × 630 link cards for every surface that gets shared. Build one in the editor, or use a classic."
}

const FORMATS: ReadonlyArray<Format> = [{ id: "og", name: "OG image", w: 1200, h: 630 }]

const footer = (left: string, right: string) => ({ on: true, left, right })

const PRESETS: ReadonlyArray<Preset> = [
  {
    name: "Homepage",
    format: "og",
    composition: compose({
      text: {
        eyebrowOn: false,
        title: "Scoped keys for\n*every* agent.",
        subtitle: "Session keys with policies, on any Kernel smart account.",
        size: 76,
        dy: -2
      },
      object: { id: pickObject("key", "shield"), size: 0.86 },
      ui: { logo: { on: true, x: 13.5, y: 13 }, footer: footer("namera.ai", "pnpm add @namera-ai/sdk@rc") }
    })
  },
  {
    name: "Partner",
    format: "og",
    composition: compose({
      text: { eyebrow: "Namera × 1Claw", title: "Managed wallets\nfor *AI agents*", size: 72 },
      object: { id: pickObject("oneclaw", "key"), size: 0.86 },
      ui: { footer: footer("namera.ai/blog", "Integration") }
    })
  },
  {
    name: "Docs page",
    format: "og",
    composition: compose({
      text: { eyebrow: "Docs / Policies", title: "Cap what an agent\ncan *spend*.", size: 68, width: 54 },
      object: { id: pickObject("bolt", "shield"), size: 0.7 },
      backdrop: { steps: true, seed: 44, beamX: 70 },
      ui: { footer: footer("namera.ai/docs/policies/spend", "Docs") }
    })
  },
  {
    name: "Blog post",
    format: "og",
    composition: compose({
      layout: "headline",
      text: {
        eyebrow: "Engineering",
        title: "Why a grant is a *signed* token,\nnot an API key.",
        size: 66,
        width: 88,
        align: "left"
      },
      backdrop: { field: pickField("ribbed", "spheres"), fieldOpacity: 0.4, blur: 5, vignette: 0.9, beamX: 64 },
      ui: { footer: footer("namera.ai/blog", "6 min read") }
    })
  },
  {
    name: "Changelog",
    format: "og",
    composition: compose({
      layout: "number",
      text: { eyebrow: "Changelog", figure: "rc.2", title: "@namera-ai/sdk 2.0.0", font: "serif", size: 64 },
      backdrop: { field: pickField("discs", "spheres"), fieldOpacity: 0.6, fieldScale: 1.4, blur: 4, beamX: 50 },
      ui: { footer: footer("namera.ai/changelog", "Unaudited release candidate") }
    })
  },
  {
    name: "SDK reference",
    format: "og",
    composition: compose({
      layout: "split",
      text: {
        eyebrow: "SDK",
        title: "Grant.*toAccount*",
        subtitle: "Turn a grant into a viem account your agent signs with.",
        size: 64,
        width: 40
      },
      ui: { code: { on: true, x: 73, y: 50, scale: 0.92 }, footer: footer("namera.ai/docs/sdk/grant", "Reference") }
    })
  }
]

export default function OgImagesDemo() {
  return (
    <div className="grid gap-20">
      <Studio formats={FORMATS} presets={PRESETS} file="namera-og" />
      <Section title="Classic" note="The original link cards, fixed. Export them as they are.">
        <ClassicOg />
      </Section>
    </div>
  )
}
