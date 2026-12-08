import { MARK_HEIGHT, MARK_PATHS, MARK_WIDTH } from "@namera-ai/ui/components/brand/mark"
import { MONO, SANS, SERIF } from "./fonts.ts"
import type { TileKind } from "./og-tiles.ts"

/* The brand kit's OG template (Social, OG images), set in the site's faces. A docs page: black with an off-centre pool
   of light, the wordmark, a mono section, a serif headline with one italic word, a line about the page, its 3D tile
   on the right and its path at the bottom. A section page (`feature`): only the wordmark, a large headline and a
   large tile. */

export interface OgContent {
  /** Mono capitals above the headline: "Docs / SDK". Unused on a section page. */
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
  /** A section page's card: the headline and the tile, large. */
  readonly feature?: boolean | undefined
}

const fg1 = "#f0f0f0"
const fg2 = "#a3aaad"
const fg3 = "#6e7679"
const headlineColor = "#f4f4f5"

const MAX_DESCRIPTION = 140

/** `text` cut at the last word that fits in `MAX_DESCRIPTION` characters, with an ellipsis. */
const shorten = (text: string) =>
  text.length <= MAX_DESCRIPTION ? text : `${text.slice(0, MAX_DESCRIPTION).replace(/\s+\S*$/, "")}…`

function Wordmark({ size }: { readonly size: number }) {
  const markSize = size * 0.88
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.36 }}>
      <svg width={(markSize * MARK_WIDTH) / MARK_HEIGHT} height={markSize} viewBox={`0 0 ${MARK_WIDTH} ${MARK_HEIGHT}`}>
        {MARK_PATHS.map((d) => <path key={d} d={d} fill={fg1} />)}
      </svg>
      <span style={{ fontFamily: SANS, fontSize: size, fontWeight: 500, letterSpacing: "-0.03em", color: fg1 }}>
        Namera
      </span>
    </div>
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

const headlineSize = (title: string) => (title.length <= 22 ? 80 : title.length <= 40 ? 68 : 56)

function Headline(
  { title, emphasis, size }: { readonly title: string; readonly emphasis?: string | undefined; readonly size: number }
) {
  const [before, em, after] = splitTitle(title, emphasis)
  return (
    <div
      style={{
        display: "block",
        fontFamily: SERIF,
        fontSize: size,
        lineHeight: 1.04,
        letterSpacing: "-0.02em",
        // The kit fades headlines with a clipped gradient; Takumi can't clip a background to text, so a solid white.
        color: headlineColor,
        textWrap: "balance"
      }}
    >
      {before}
      {em !== "" && <span style={{ fontStyle: "italic", paddingRight: "0.04em" }}>{em}</span>}
      {after}
    </div>
  )
}

const pool = (x: string, y: string, strength: number) =>
  `radial-gradient(48% 70% at ${x} ${y}, rgba(255,255,255,${strength}), rgba(255,255,255,${
    strength / 4
  }) 55%, rgba(255,255,255,0) 100%)`

/** A section page: the wordmark, then a large headline on the left and a large tile on the right. */
function FeatureCard({ emphasis, image, title }: OgContent & { readonly image: string | undefined }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: "#000000",
        backgroundImage: pool("76%", "50%", 0.07)
      }}
    >
      <div style={{ position: "absolute", left: 80, top: 72, display: "flex" }}>
        <Wordmark size={32} />
      </div>
      <div
        style={{ position: "absolute", left: 80, top: 0, bottom: 0, width: 590, display: "flex", alignItems: "center" }}
      >
        <div style={{ display: "flex", width: 590, paddingTop: 40 }}>
          <Headline title={title} emphasis={emphasis} size={title.length <= 22 ? 96 : 88} />
        </div>
      </div>
      {image !== undefined && (
        <img src={image} alt="" width={430} height={430} style={{ position: "absolute", right: 72, top: 100 }} />
      )}
    </div>
  )
}

export function OgImage(props: OgContent & { readonly image: string | undefined }) {
  if (props.feature === true) return <FeatureCard {...props} />
  const { description, emphasis, image, path, section, title } = props
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: "#000000",
        backgroundImage: pool("20%", "45%", 0.055)
      }}
    >
      <div style={{ position: "absolute", left: 72, top: 64, display: "flex" }}>
        <Wordmark size={32} />
      </div>
      <div style={{ position: "absolute", left: 72, top: 176, width: 640, display: "flex", flexDirection: "column" }}>
        <span
          style={{ fontFamily: MONO, fontSize: 18, letterSpacing: "0.08em", textTransform: "uppercase", color: fg3 }}
        >
          {section}
        </span>
        <div style={{ marginTop: 30, display: "flex" }}>
          <Headline title={title} emphasis={emphasis} size={headlineSize(title)} />
        </div>
        {description !== undefined && description !== "" && (
          <p
            style={{
              margin: 0,
              marginTop: 26,
              width: 600,
              fontFamily: SANS,
              fontSize: 24,
              lineHeight: 1.4,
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
      <span style={{ position: "absolute", left: 72, bottom: 56, fontFamily: MONO, fontSize: 20, color: fg3 }}>
        namera.ai{path === "/" ? "" : path}
      </span>
    </div>
  )
}
