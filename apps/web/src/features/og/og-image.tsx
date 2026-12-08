import { MARK_HEIGHT, MARK_PATHS, MARK_WIDTH } from "@namera-ai/ui/components/brand/mark"
import type { TileKind } from "./og-tiles.ts"

/* The brand kit's OG template (Social, OG images): black with an off-centre pool of light, the wordmark, a mono
   section, a serif headline with one italic word, the page's 3D tile on the right, and its path at the bottom. */

export interface OgContent {
  /** Mono capitals above the headline: "Docs / SDK". */
  readonly section: string
  readonly title: string
  /** The word set in italic; the title's last word when unset. */
  readonly emphasis?: string | undefined
  /** The page's tile, drawn on the right. */
  readonly tile: TileKind
  /** The page's path, printed at the bottom as `namera.ai/…`. */
  readonly path: string
  /** A line under the headline; long ones are cut at a word. */
  readonly description?: string | undefined
  /** A section page's composed background (`public/og-grounds/<name>.webp`), in place of the black pool and tile. */
  readonly ground?: string | undefined
}

const fg1 = "#f0f0f0"
const fg2 = "#a3aaad"
const fg3 = "#6e7679"

const MAX_DESCRIPTION = 140

/** `text` cut at the last word that fits in `MAX_DESCRIPTION` characters, with an ellipsis. */
const shorten = (text: string) =>
  text.length <= MAX_DESCRIPTION ? text : `${text.slice(0, MAX_DESCRIPTION).replace(/\s+\S*$/, "")}…`

function Mark({ size, color }: { readonly size: number; readonly color: string }) {
  return (
    <svg width={(size * MARK_WIDTH) / MARK_HEIGHT} height={size} viewBox={`0 0 ${MARK_WIDTH} ${MARK_HEIGHT}`}>
      {MARK_PATHS.map((d) => <path key={d} d={d} fill={color} />)}
    </svg>
  )
}

/**
 * The headline around its one italic word: `emphasis` when given, else the last word ("Create a *grant*"), or for a
 * code name the part after its last dot ("Policy.*spend*"). Other one-word titles stay upright.
 */
function splitTitle(title: string, emphasis: string | undefined): readonly [string, string, string] {
  if (emphasis !== undefined) {
    const at = title.indexOf(emphasis)
    if (at >= 0) return [title.slice(0, at), emphasis, title.slice(at + emphasis.length)]
  }
  const match = /^(.*[\s.])([^\s.]+?)([.?!:]*)$/.exec(title)
  return match === null ? [title, "", ""] : [match[1] ?? "", match[2] ?? "", match[3] ?? ""]
}

const headlineSize = (title: string) => (title.length <= 22 ? 84 : title.length <= 40 ? 72 : 60)

export function OgImage(
  { description, emphasis, groundImage, image, path, section, title }: OgContent & {
    readonly image: string | undefined
    readonly groundImage?: string | undefined
  }
) {
  const [before, em, after] = splitTitle(title, emphasis)
  // A section page leaves the right half to its art, so its copy is narrower and its headline larger.
  const grounded = groundImage !== undefined
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: "#000000",
        ...(grounded
          ? { backgroundImage: `url(${groundImage})`, backgroundSize: "100% 100%" }
          : {
            backgroundImage:
              "radial-gradient(46% 62% at 20% 45%, rgba(255,255,255,0.055), rgba(255,255,255,0.015) 55%, rgba(255,255,255,0) 100%)"
          })
      }}
    >
      <div style={{ position: "absolute", left: 72, top: 64, display: "flex", alignItems: "center", gap: 12 }}>
        <Mark size={30} color={fg1} />
        <span style={{ fontFamily: "Inter", fontSize: 34, fontWeight: 500, letterSpacing: "-0.045em", color: fg1 }}>
          Namera
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          left: 72,
          top: grounded ? 172 : 176,
          width: grounded ? 580 : 640,
          display: "flex",
          flexDirection: "column"
        }}
      >
        <span
          style={{
            fontFamily: "JetBrains Mono",
            fontSize: 18,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: fg3
          }}
        >
          {section}
        </span>
        <div
          style={{
            marginTop: 30,
            display: "block",
            fontFamily: "Instrument Serif",
            fontSize: grounded ? (title.length <= 22 ? 88 : 72) : headlineSize(title),
            lineHeight: 1,
            letterSpacing: "-0.012em",
            // The kit fades headlines with a clipped gradient; Takumi can't clip a background to text, so a solid white.
            color: "#f4f4f5",
            textWrap: "balance"
          }}
        >
          {before}
          {em !== "" && <span style={{ fontStyle: "italic", paddingRight: "0.04em" }}>{em}</span>}
          {after}
        </div>
        {description !== undefined && description !== "" && (
          <p
            style={{
              margin: 0,
              marginTop: 26,
              width: grounded ? 540 : 600,
              fontFamily: "Inter",
              fontSize: 24,
              lineHeight: 1.4,
              letterSpacing: "-0.01em",
              color: fg2,
              textWrap: "pretty"
            }}
          >
            {shorten(description)}
          </p>
        )}
      </div>
      {image !== undefined && (
        <img src={image} alt="" width={300} height={300} style={{ position: "absolute", right: 84, top: 160 }} />
      )}
      <span
        style={{ position: "absolute", left: 72, bottom: 56, fontFamily: "JetBrains Mono", fontSize: 20, color: fg3 }}
      >
        namera.ai{path === "/" ? "" : path}
      </span>
    </div>
  )
}
