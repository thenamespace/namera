import { MARK_PATHS } from "@namera-ai/ui/components/brand/mark"
import { cn } from "@namera-ai/ui/lib/cn"
import type { CSSProperties, ReactNode } from "react"
import { objectName, objectStill } from "./art-library.ts"
import { Backdrop, Grain } from "./backdrop.tsx"
import { type Composition, type Layout, OBJECT_LAYOUTS, type TextSettings, unitOf } from "./composition.ts"
import { Overlays } from "./overlays.tsx"
import { Still } from "./still.tsx"

/*
 * Draws a composition at a format's real size. The layout decides two anchors, where the text block and the object
 * sit; everything else (sizes, nudges, overlays) is laid on top from the settings.
 */

const emphasise = (title: string): ReactNode =>
  title.split(/(\*[^*\n]+\*)/).map((part, i) =>
    part.length > 2 && part.startsWith("*") && part.endsWith("*")
      // oxlint-disable-next-line react/no-array-index-key -- parts are positional
      ? <em key={i} className="pr-[0.04em] italic">{part.slice(1, -1)}</em>
      : part
  )

const LIT = "bg-[linear-gradient(to_right_bottom,#ffffff_25%,rgb(255_255_255/0.5))] bg-clip-text text-transparent"
const SILVER = "bg-[linear-gradient(180deg,#ffffff_15%,#a9a9ad_55%,#4c4c52)] bg-clip-text text-transparent"

interface Anchors {
  /** The text block's anchor point and which of its corners sits there, as translate percentages. */
  readonly text: { readonly x: number; readonly y: number; readonly ox: number; readonly oy: number }
  /** The object's centre. */
  readonly object: { readonly x: number; readonly y: number }
  /** Multiplier on the text width: tall formats stack text under the object, so it gets the full width. */
  readonly widthBoost: number
  /** Multiplier on the object size: stacked over text in a tall format, it gets only the top part. */
  readonly objectScale?: number
}

function anchorsOf(layout: Layout, w: number, h: number, unit: number, objectSize: number): Anchors {
  const pad = 72 * unit
  const tall = h >= w * 0.9
  // A side slot as wide as the object needs, but never more than about a quarter of the board.
  const side = Math.min(w * 0.27, h * 0.62)
  if (tall && (layout === "interface" || layout === "split")) {
    return { text: { x: pad, y: h * 0.1, ox: 0, oy: 0 }, object: { x: w / 2, y: h / 2 }, widthBoost: 1.7 }
  }
  if (tall && (layout === "object-right" || layout === "object-left")) {
    return {
      text: { x: pad, y: h * 0.56, ox: 0, oy: 0 },
      object: { x: layout === "object-right" ? w * 0.64 : w * 0.36, y: h * 0.28 },
      widthBoost: 1.7,
      objectScale: 0.6
    }
  }
  switch (layout) {
    case "object-right":
      return { text: { x: pad, y: h / 2, ox: 0, oy: -50 }, object: { x: w - side, y: h / 2 }, widthBoost: 1 }
    case "object-left":
      return {
        text: { x: Math.min(w * 0.5, side * 2 + pad * 0.3), y: h / 2, ox: 0, oy: -50 },
        object: { x: side, y: h / 2 },
        widthBoost: 1
      }
    case "centered":
      return {
        text: { x: w / 2, y: h * 0.4 + objectSize * h * 0.48, ox: -50, oy: 0 },
        object: { x: w / 2, y: h * 0.4 },
        widthBoost: 1.6
      }
    case "interface":
    case "split":
      return { text: { x: pad, y: h / 2, ox: 0, oy: -50 }, object: { x: w * 0.75, y: h / 2 }, widthBoost: 1 }
    case "headline":
    case "number":
    case "person":
      return { text: { x: w / 2, y: h / 2, ox: -50, oy: -50 }, object: { x: w / 2, y: h / 2 }, widthBoost: 1.6 }
  }
}

function Eyebrow({ text, unit }: { readonly text: string; readonly unit: number }) {
  return (
    <span
      className="inline-flex items-center rounded-full bg-[#121214] font-sans font-medium whitespace-nowrap text-[#ececec] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)]"
      style={{ height: 32 * unit, paddingInline: 15 * unit, fontSize: 16 * unit }}
    >
      {text}
    </span>
  )
}

function titleStyle(text: TextSettings, size: number): CSSProperties {
  const serif = text.font === "serif"
  return {
    fontSize: size,
    fontWeight: text.weight,
    lineHeight: text.leading,
    // Light sans reads best opened up, as Resend sets it; heavier faces and the serif close up.
    letterSpacing: serif ? "-0.012em" : text.weight <= 400 ? "0.012em" : "-0.035em"
  }
}

function Title(
  { text, unit, size = text.size }: { readonly text: TextSettings; readonly unit: number; readonly size?: number }
) {
  if (text.title.trim() === "") return null
  return (
    <h2
      className={cn(
        "m-0 pb-[0.08em] whitespace-pre-line text-balance",
        text.font === "serif" ? "font-display" : "font-sans",
        text.lit ? LIT : "text-[#f2f2f3]"
      )}
      style={titleStyle(text, size * unit)}
    >
      {emphasise(text.title)}
    </h2>
  )
}

function Subtitle({ text, unit }: { readonly text: string; readonly unit: number }) {
  if (text.trim() === "") return null
  return (
    <p
      className="m-0 font-sans leading-[1.4] tracking-[-0.01em] whitespace-pre-line text-balance text-[#a1a1a6]"
      style={{ fontSize: 24 * unit }}
    >
      {text}
    </p>
  )
}

function Avatar({ src, unit }: { readonly src: string; readonly unit: number }) {
  const size = 156 * unit
  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-full bg-[#141417]"
      style={{
        width: size,
        height: size,
        boxShadow: `0 0 0 ${6 * unit}px #08080a, 0 0 0 ${7 * unit}px rgb(255 255 255 / 0.16)`
      }}
    >
      {src === "" ?
        (
          <svg viewBox="0 0 180 149" className="w-[46%] fill-[#ececec]" aria-hidden="true">
            {MARK_PATHS.map((d) => <path key={d} d={d} />)}
          </svg>
        ) :
        <img src={src} alt="" className="size-full object-cover grayscale" />}
    </span>
  )
}

function TextBlock({ composition, unit }: { readonly composition: Composition; readonly unit: number }) {
  const { layout, text } = composition
  const eyebrow = text.eyebrowOn && text.eyebrow.trim() !== ""
  if (layout === "number") {
    return (
      <>
        {eyebrow && (
          <span className="font-sans font-medium tracking-[-0.01em] text-[#a8a8ac]" style={{ fontSize: 28 * unit }}>
            {text.eyebrow}
          </span>
        )}
        <span
          className={cn(
            "pb-[0.04em] leading-[0.95] tracking-[-0.03em] whitespace-nowrap tabular-nums",
            text.font === "serif" ? "font-display" : "font-sans",
            text.lit ? SILVER : "text-[#f2f2f3]"
          )}
          style={{ fontSize: text.size * 2.9 * unit, fontWeight: text.weight }}
        >
          {text.figure}
        </span>
        <Title text={text} unit={unit} size={text.size * 0.42} />
        <Subtitle text={text.subtitle} unit={unit} />
      </>
    )
  }
  return (
    <>
      {layout === "person" && <Avatar src={text.avatar} unit={unit} />}
      {eyebrow && layout !== "person" && <Eyebrow text={text.eyebrow} unit={unit} />}
      <Title text={text} unit={unit} />
      <Subtitle text={text.subtitle} unit={unit} />
    </>
  )
}

function ObjectArt(
  { composition, w, h, at, scale }: {
    readonly composition: Composition
    readonly w: number
    readonly h: number
    readonly at: { readonly x: number; readonly y: number }
    readonly scale: number
  }
) {
  const { object, layout } = composition
  if (object.id === "" || !OBJECT_LAYOUTS.includes(layout)) return null
  const size = object.size * h * scale
  // Bleeding pushes the object towards the edge it is nearest to (down, when centred).
  const bleed = !object.bleed ? [0, 0] : layout === "centered" ? [0, size * 0.32] : [
    at.x > w / 2 ? size * 0.3 : -size * 0.3,
    0
  ]
  const x = at.x + (object.dx / 100) * w + (bleed[0] ?? 0)
  const y = at.y + (object.dy / 100) * h + (bleed[1] ?? 0)
  return (
    <Still
      key={object.id}
      src={objectStill(object.id)}
      name={objectName(object.id)}
      className="absolute"
      style={{
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        opacity: object.opacity,
        transform: `rotate(${object.rotate}deg) scaleX(${object.mirror ? -1 : 1})`,
        // The still is lit on its own black: lightening drops that black into the backdrop, so the beam and pattern
        // run up to the object, and a soft round mask hides the square it was rendered in.
        mixBlendMode: "lighten",
        maskImage: "radial-gradient(closest-side, #000 72%, transparent 100%)"
      }}
    />
  )
}

/** A composition drawn at `w` × `h` artboard px. */
export function Scene(
  { composition, w, h }: { readonly composition: Composition; readonly w: number; readonly h: number }
) {
  const unit = unitOf(w, h)
  const { text } = composition
  const anchors = anchorsOf(composition.layout, w, h, unit, composition.object.size)
  const align = text.align
  return (
    <div className="absolute inset-0 overflow-hidden font-sans">
      <Backdrop settings={composition.backdrop} w={w} h={h} unit={unit} />
      <ObjectArt composition={composition} w={w} h={h} at={anchors.object} scale={anchors.objectScale ?? 1} />
      <Overlays ui={composition.ui} unit={unit} />
      <div
        className={cn(
          "absolute flex flex-col",
          align === "center" ? "items-center text-center" : align === "right" ? "items-end text-right" : "items-start"
        )}
        style={{
          left: anchors.text.x + (text.dx / 100) * w,
          top: anchors.text.y + (text.dy / 100) * h,
          width: Math.min(w * 0.94, (text.width / 100) * w * anchors.widthBoost),
          gap: 22 * unit,
          transform: `translate(${anchors.text.ox}%, ${anchors.text.oy}%)`
        }}
      >
        <TextBlock composition={composition} unit={unit} />
      </div>
      <Grain amount={composition.backdrop.grain} unit={unit} />
    </div>
  )
}
