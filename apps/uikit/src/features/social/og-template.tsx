import { Logo } from "@namera-ai/ui/components/brand/logo"
import { SegmentedControl, SegmentedControlItem } from "@namera-ai/ui/components/ui/segmented-control"
import { useState } from "react"
import { ArtBg, Headline, Kicker, type TileKind, TileStill } from "./art.tsx"
import { Artboard } from "./artboard.tsx"
import { SpecSheet } from "./spec-sheet.tsx"
import { Zone } from "./zones.tsx"

/*
 * The dynamic OG template. The live site renders the same layout server side (apps/web/src/features/og/og-image.tsx):
 * keep positions, sizes and the headline size steps in step with it.
 */

const W = 1200
const H = 630

interface Sample {
  readonly section: string
  /** Before, the italic word, after. */
  readonly title: readonly [string, string, string]
  readonly path: string
  readonly tile: TileKind
}

const SAMPLES: Record<string, Sample> = {
  Docs: {
    section: "Docs / Policies",
    title: ["Limit calls with ", "rateLimit", "."],
    path: "/docs/policies/rate-limit",
    tile: "rate"
  },
  Guide: {
    section: "Guides",
    title: ["Revoke a session on ", "every", " chain."],
    path: "/docs/guides/revoke",
    tile: "revoke"
  },
  Blog: {
    section: "Blog / Dec 4, 2026",
    title: ["Passkeys can ", "own", " accounts now."],
    path: "/blog/passkey-owners",
    tile: "passkey"
  }
}

/** The headline steps down as the title grows, as on the live site. */
const headlineSize = (title: string) => (title.length <= 22 ? 84 : title.length <= 40 ? 72 : 60)

function TemplateOg({ sample }: { readonly sample: Sample }) {
  const title = sample.title.join("")
  return (
    <ArtBg pool="20% 45%">
      <Logo size={34} title={null} className="absolute top-16 left-[72px]" />
      <Kicker className="absolute top-[176px] left-[72px]">{sample.section}</Kicker>
      <div className="absolute top-[228px] left-[72px] w-[640px]">
        <Headline size={headlineSize(title)}>
          {sample.title[0]}
          <em>{sample.title[1]}</em>
          {sample.title[2]}
        </Headline>
      </div>
      <TileStill kind={sample.tile} size={300} className="absolute top-40 right-[84px]" />
      <span className="absolute bottom-14 left-[72px] font-mono text-[20px] leading-none text-fg-3">
        namera.ai{sample.path}
      </span>
    </ArtBg>
  )
}

// Where each field sits, in artboard px. Drawn over the preview, never into the export.
const FIELDS = [
  { label: "section", x: 60, y: 164, w: 420, h: 42, at: "right" },
  { label: "title + em", x: 60, y: 216, w: 676, h: 196, at: "below" },
  { label: "tile", x: 806, y: 150, w: 320, h: 320, at: "above" },
  { label: "path", x: 60, y: 540, w: 600, h: 46, at: "right" }
] as const

/** The template with a sample switch and a field overlay: four fields change per page, the rest is fixed. */
export function OgTemplate() {
  const [sample, setSample] = useState("Docs")
  const [fields, setFields] = useState(true)
  const current = SAMPLES[sample] ?? SAMPLES["Docs"]!
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          aria-label="Sample"
          size="sm"
          value={sample}
          onValueChange={(value) => value !== null && setSample(value)}
        >
          {Object.keys(SAMPLES).map((name) => (
            <SegmentedControlItem key={name} value={name}>{name}</SegmentedControlItem>
          ))}
        </SegmentedControl>
        <SegmentedControl
          aria-label="Fields"
          size="sm"
          value={fields ? "fields" : "clean"}
          onValueChange={(value) => setFields(value === "fields")}
        >
          <SegmentedControlItem value="fields">Fields</SegmentedControlItem>
          <SegmentedControlItem value="clean">Clean</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <Artboard
        name="Template"
        file={`namera-og-template-${sample.toLowerCase()}`}
        w={W}
        h={H}
        note="Blue fields change per page"
        overlay={FIELDS.map((field) => (
          <Zone
            key={field.label}
            w={W}
            h={H}
            x={field.x}
            y={field.y}
            zw={field.w}
            zh={field.h}
            label={field.label}
            labelAt={field.at}
            show={fields}
          />
        ))}
      >
        <TemplateOg sample={current} />
      </Artboard>
      <SpecSheet
        heading="Fields"
        title="Namera OG template fields"
        rows={[
          ["section", "string, up to 32 characters", "mono 18, uppercase"],
          ["title + em", "string, up to 48 characters", "one word in italic"],
          ["tile", "tile kind", "key, policy, spend, revoke, passkey and more"],
          ["path", "canonical path", "printed after namera.ai"],
          ["fixed", "wordmark, background, grain", "never changes"]
        ]}
      />
    </div>
  )
}
