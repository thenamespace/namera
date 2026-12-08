import { pickField, pickObject } from "../../features/social/compose/art-library.ts"
import { compose } from "../../features/social/compose/composition.ts"
import { type Format, type Preset, Studio } from "../../features/social/compose/studio.tsx"

export const meta = {
  description:
    "Dark covers for blog posts, 1200 × 630: a path-traced object or field, one beam of light, a label and a light title. Start from a preset, change anything, export."
}

const FORMATS: ReadonlyArray<Format> = [{ id: "cover", name: "Blog cover", w: 1200, h: 630 }]

const PRESETS: ReadonlyArray<Preset> = [
  {
    name: "Object right",
    format: "cover",
    composition: compose({
      text: { eyebrow: "Product", title: "Agents need *permissions*,\nnot private keys" },
      object: { id: pickObject("key", "shield") }
    })
  },
  {
    name: "Partner",
    format: "cover",
    composition: compose({
      text: { eyebrow: "Namera × 1Claw", title: "Managed wallets\nfor *AI agents*", size: 70 },
      object: { id: pickObject("oneclaw", "key"), size: 1.5, bleed: true, dx: 5, rotate: 12 },
      backdrop: { beamX: 80, beamAngle: 20, beamStrength: 0.35, vignette: 0.6 }
    })
  },
  {
    name: "Case study",
    format: "cover",
    composition: compose({
      layout: "headline",
      text: { eyebrow: "Built with Namera", title: "Agents trade stocks.\nYou set the *limits*.", size: 74, width: 80 },
      backdrop: { surface: "dither-field", surfaceOpacity: 0.7, beam: false, vignette: 0.75 }
    })
  },
  {
    name: "Guide with diagram",
    format: "cover",
    composition: compose({
      layout: "split",
      text: { eyebrow: "Guide", title: "How a grant\nis *enforced*", size: 84, width: 44 },
      backdrop: { field: pickField("spheres"), fieldOpacity: 0.35, blur: 4, fieldX: 20, beamX: 62, vignette: 0.8 },
      ui: {
        diagram: {
          on: true,
          x: 72,
          y: 50,
          scale: 1.2,
          nodes: "Agent\nSession key\nPolicy check\nKernel account\n~Chain"
        }
      }
    })
  },
  {
    name: "Big number",
    format: "cover",
    composition: compose({
      layout: "number",
      text: { eyebrow: "Sessions granted", title: "", figure: "10,000", align: "center", size: 72 },
      backdrop: { field: pickField("spheres"), fieldOpacity: 0.6, fieldScale: 1.35, fieldY: 70, blur: 5, beamX: 40 }
    })
  },
  {
    name: "Centered tile",
    format: "cover",
    composition: compose({
      layout: "centered",
      text: { eyebrow: "New", title: "Passkeys can own accounts", font: "sans", size: 44, align: "center" },
      object: { id: pickObject("shield"), size: 0.5 },
      backdrop: { steps: true, seed: 31, beamX: 34, beamAngle: 20 }
    })
  },
  {
    name: "Headline over a field",
    format: "cover",
    composition: compose({
      layout: "headline",
      text: { eyebrow: "Year in review", title: "Top 10 features of *2026*", size: 80, align: "center", width: 80 },
      backdrop: { field: pickField("cylinders", "ribbed"), fieldOpacity: 0.45, blur: 2, vignette: 0.85, beamX: 50 }
    })
  },
  {
    name: "Interface",
    format: "cover",
    composition: compose({
      layout: "interface",
      text: { eyebrow: "Engineering", title: "Track every\n*grant*", size: 76, width: 42 },
      ui: { window: { on: true, x: 80, y: 58, scale: 1.1 } }
    })
  },
  {
    name: "Webhooks",
    format: "cover",
    composition: compose({
      layout: "headline",
      text: { eyebrow: "New", title: "Webhooks", font: "sans", weight: 400, size: 60, align: "center", dy: -6 },
      backdrop: { steps: true, seed: 12, beamX: 50, beamAngle: 0 },
      ui: {
        chips: {
          on: true,
          x: 50,
          y: 76,
          scale: 1.25,
          mono: true,
          items: "{\"grant.created\": …}\n{\"session.used\": …}\n{\"grant.revoked\": …}"
        }
      }
    })
  },
  {
    name: "Person",
    format: "cover",
    composition: compose({
      layout: "person",
      text: {
        title: "Namera team",
        subtitle: "Building the permission layer",
        font: "sans",
        weight: 500,
        size: 56,
        align: "center"
      },
      backdrop: { beamX: 30, beamAngle: 30 }
    })
  },
  {
    name: "Object left",
    format: "cover",
    composition: compose({
      layout: "object-left",
      text: { eyebrow: "Engineering", title: "Idempotent\nsession keys", font: "sans", weight: 400, size: 50 },
      object: { id: pickObject("chip", "key"), size: 0.78 },
      backdrop: { steps: true, seed: 5, beamX: 30 }
    })
  }
]

export default function BlogCoversDemo() {
  return <Studio formats={FORMATS} presets={PRESETS} file="namera-blog" />
}
