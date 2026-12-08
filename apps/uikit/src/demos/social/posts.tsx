import { ClassicPosts } from "../../features/social/classic/posts.tsx"
import { pickField, pickObject } from "../../features/social/compose/art-library.ts"
import { compose } from "../../features/social/compose/composition.ts"
import { type Format, type Preset, Studio } from "../../features/social/compose/studio.tsx"
import { Section } from "../../features/social/section.tsx"

export const meta = {
  description: "Post images for X and LinkedIn, one idea per image. Pick a size, start from a preset, export."
}

const FORMATS: ReadonlyArray<Format> = [
  { id: "landscape", name: "Landscape", w: 1600, h: 900, note: "16 : 9" },
  { id: "square", name: "Square", w: 1080, h: 1080, note: "Carousels" },
  { id: "portrait", name: "Portrait", w: 1080, h: 1350, note: "4 : 5, thread covers" },
  { id: "x", name: "X", w: 1200, h: 675, note: "Single image post" },
  { id: "linkedin", name: "LinkedIn", w: 1200, h: 627, note: "Link and image posts" }
]

const PRESETS: ReadonlyArray<Preset> = [
  {
    name: "Launch",
    format: "landscape",
    composition: compose({
      text: {
        eyebrow: "Release candidate",
        title: "Namera *v2*\nis here.",
        subtitle: "Session keys, policies and grants for agents.",
        size: 84
      },
      object: { id: pickObject("key", "shield"), size: 0.84 },
      ui: { logo: { on: true, x: 12, y: 12 } }
    })
  },
  {
    name: "Integration",
    format: "landscape",
    composition: compose({
      text: {
        eyebrow: "Integration",
        title: "Namera *×* 1Claw",
        subtitle: "Accounts and session keys owned by an HSM-held key.",
        size: 84
      },
      object: { id: pickObject("oneclaw", "key"), size: 0.84 },
      ui: { logo: { on: true, x: 12, y: 12 } }
    })
  },
  {
    name: "Stat",
    format: "landscape",
    composition: compose({
      layout: "number",
      text: { eyebrow: "Multichain grants", figure: "5", title: "chains, one signature", size: 80 },
      backdrop: { field: pickField("spheres"), fieldOpacity: 0.9, fieldScale: 1.3, blur: 3, fieldY: 65 }
    })
  },
  {
    name: "Code",
    format: "square",
    composition: compose({
      layout: "headline",
      text: { eyebrowOn: false, title: "Deny by default.\nAllow *exactly* this.", size: 64, dy: -27 },
      backdrop: { beamX: 30 },
      ui: {
        code: {
          on: true,
          x: 50,
          y: 62,
          scale: 0.92,
          file: "session.ts",
          text: `const session = Session.from({
  signer: SessionKey.ecdsa(agent),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.spend({ token: USDC, amount, period: "day" }),
    Policy.rateLimit({ count: 20, period: "hour" }),
  ],
})`
        }
      }
    })
  },
  {
    name: "Spotlight",
    format: "portrait",
    composition: compose({
      layout: "centered",
      text: {
        eyebrow: "Passkeys",
        title: "A passkey can\n*own* the account.",
        subtitle: "Face ID signs the grant. No seed phrase to leak.",
        size: 72
      },
      object: { id: pickObject("shield"), size: 0.4 },
      backdrop: { beamX: 50, beamAngle: 8, steps: true, seed: 3 }
    })
  },
  {
    name: "Explainer",
    format: "x",
    composition: compose({
      layout: "headline",
      text: { eyebrow: "Thread", title: "How session keys *actually* work", size: 60, dy: -14, width: 80 },
      backdrop: { field: pickField("cylinders", "ribbed"), fieldOpacity: 0.3, blur: 6 },
      ui: {
        diagram: { on: true, x: 50, y: 70, scale: 0.85, direction: "row", nodes: "Owner\nGrant\nAgent\n~Revoke" }
      }
    })
  },
  {
    name: "Company post",
    format: "linkedin",
    composition: compose({
      layout: "object-left",
      text: { eyebrow: "Company", title: "Give agents a key,\n*not* the vault.", size: 64 },
      object: { id: pickObject("robot", "key", "shield"), size: 0.86 },
      ui: { footer: { on: true, left: "namera.ai", right: "" } }
    })
  }
]

export default function PostsDemo() {
  return (
    <div className="grid gap-20">
      <Studio formats={FORMATS} presets={PRESETS} file="namera-post" />
      <Section title="Classic" note="The original post templates, fixed. Export them as they are.">
        <ClassicPosts />
      </Section>
    </div>
  )
}
