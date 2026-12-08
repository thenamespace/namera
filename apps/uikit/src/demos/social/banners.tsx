import { ClassicBanners } from "../../features/social/classic/banners.tsx"
import { pickField, pickObject } from "../../features/social/compose/art-library.ts"
import { compose } from "../../features/social/compose/composition.ts"
import { type Format, type Preset, Studio } from "../../features/social/compose/studio.tsx"
import { Section } from "../../features/social/section.tsx"

export const meta = {
  description:
    "Headers sit behind avatars and buttons. Turn on the safe area and keep the words where nothing covers them."
}

const FORMATS: ReadonlyArray<Format> = [
  {
    id: "x",
    name: "X header",
    w: 1500,
    h: 500,
    zones: [
      { x: 0, y: 56, w: 1500, h: 388, label: "Visible on phones" },
      { x: 40, y: 333, w: 335, h: 335, label: "Avatar", tone: "deny", round: true }
    ]
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    w: 1584,
    h: 396,
    zones: [{ x: 24, y: 256, w: 260, h: 140, label: "Logo", tone: "deny" }]
  },
  {
    id: "github",
    name: "GitHub social",
    w: 1280,
    h: 640,
    note: "Settings, Social preview",
    zones: [{ x: 40, y: 40, w: 1200, h: 560, label: "Safe 1200 × 560" }]
  },
  {
    id: "youtube",
    name: "YouTube",
    w: 2560,
    h: 1440,
    note: "TVs show all of it, phones the centre band",
    zones: [
      { x: 0, y: 508, w: 2560, h: 423, label: "Desktop 2560 × 423" },
      { x: 507, y: 508, w: 1546, h: 423, label: "All devices 1546 × 423", tone: "deny" }
    ]
  },
  { id: "readme", name: "README", w: 1280, h: 320, note: "Shown 830 px wide on github.com" }
]

const PRESETS: ReadonlyArray<Preset> = [
  {
    name: "X header",
    format: "x",
    composition: compose({
      text: { eyebrowOn: false, title: "Scoped keys for\n*every* agent.", size: 72, dy: -6 },
      object: { id: pickObject("key", "shield"), size: 1, dx: -2 },
      backdrop: { steps: true, seed: 21, beamX: 58 }
    })
  },
  {
    name: "LinkedIn banner",
    format: "linkedin",
    composition: compose({
      text: { eyebrowOn: false, title: "Give agents a key, *not* the vault.", size: 76, width: 56, dx: 16 },
      object: { id: pickObject("shield"), size: 1.1, bleed: true },
      backdrop: { field: pickField("ribbed", "spheres"), fieldOpacity: 0.3, blur: 6, beamX: 70 }
    })
  },
  {
    name: "GitHub social preview",
    format: "github",
    composition: compose({
      text: { eyebrowOn: false, title: "Session keys,\n*scoped* to the task.", size: 70, dy: -3 },
      object: { id: pickObject("key", "shield"), size: 0.8 },
      ui: {
        logo: { on: true, x: 13, y: 14 },
        footer: { on: true, left: "thenamespace/namera", right: "Apache-2.0" }
      }
    })
  },
  {
    name: "YouTube channel art",
    format: "youtube",
    composition: compose({
      layout: "headline",
      text: { eyebrowOn: false, title: "Keys, *scoped*.", size: 76, dy: 3 },
      backdrop: { field: pickField("spheres"), fieldOpacity: 0.8, fieldScale: 1.2, blur: 3, vignette: 0.85 },
      ui: { logo: { on: true, x: 50, y: 41, scale: 1.2 } }
    })
  },
  {
    name: "README header",
    format: "readme",
    composition: compose({
      text: { eyebrowOn: false, title: "Keys, *scoped*.", size: 78, dy: 8 },
      object: { id: pickObject("key", "shield"), size: 1.15, bleed: true },
      backdrop: { steps: true, seed: 9, beamX: 70 },
      ui: { logo: { on: true, x: 11.5, y: 24, scale: 1 } }
    })
  }
]

export default function BannersDemo() {
  return (
    <div className="grid gap-20">
      <Studio formats={FORMATS} presets={PRESETS} file="namera-banner" />
      <Section title="Classic" note="The original headers, fixed, with how they sit on each platform.">
        <ClassicBanners />
      </Section>
    </div>
  )
}
