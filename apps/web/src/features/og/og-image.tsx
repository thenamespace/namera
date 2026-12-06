import { MARK_HEIGHT, MARK_PATHS, MARK_WIDTH } from "@namera-ai/ui/components/brand/mark"

export interface OgContent {
  /** Mono caps in the top right: the section ("Docs", "Policy"). */
  readonly eyebrow: string
  readonly title: string
  readonly description?: string | undefined
  /** Set the title in the serif display face (the home page and section indexes); otherwise the sans. */
  readonly serif?: boolean
  /** Set the title in the mono face (policy builders such as `Policy.spend`). */
  readonly mono?: boolean
  /** The page's path, printed at the bottom as `namera.ai/…`. */
  readonly path: string
}

/** Font stacks of the faces the renderer has. */
export interface OgFontStacks {
  readonly sans: string
  readonly serif: string
}

const ink = "#000000"
const fg1 = "#f0f0f0"
const fg3 = "#6e7679"
const line = "#1c2023"

function Mark({ size, color }: { readonly size: number; readonly color: string }) {
  return (
    <svg width={(size * MARK_WIDTH) / MARK_HEIGHT} height={size} viewBox={`0 0 ${MARK_WIDTH} ${MARK_HEIGHT}`}>
      {MARK_PATHS.map((d) => <path key={d} d={d} fill={color} />)}
    </svg>
  )
}

/** The 1200×630 card every page shares: wordmark, section, title, one line of description, the URL. */
export function OgImage(
  { eyebrow, title, description, serif = false, mono = false, path, fonts }: OgContent & {
    readonly fonts: OgFontStacks
  }
) {
  const titleFont = serif ? fonts.serif : mono ? "Commit Mono" : fonts.sans
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: ink,
        padding: 72,
        position: "relative"
      }}
    >
      <div style={{ position: "absolute", right: -110, bottom: -70, display: "flex", opacity: 0.045 }}>
        <Mark size={420} color={fg1} />
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Mark size={30} color={fg1} />
          <span
            style={{ fontFamily: fonts.sans, fontSize: 34, fontWeight: 500, letterSpacing: "-0.045em", color: fg1 }}
          >
            Namera
          </span>
        </div>
        <span
          style={{
            fontFamily: "Commit Mono",
            fontSize: 20,
            letterSpacing: "0.08em",
            color: fg3,
            textTransform: "uppercase"
          }}
        >
          {eyebrow}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", gap: 22, maxWidth: 940 }}>
        <span
          style={{
            fontFamily: titleFont,
            fontSize: serif ? 104 : mono ? 72 : 76,
            lineHeight: serif ? 1 : 1.06,
            letterSpacing: serif ? "-0.01em" : mono ? "-0.03em" : "-0.04em",
            fontWeight: serif ? 400 : 500,
            color: fg1,
            textWrap: "balance"
          }}
        >
          {title}
        </span>
        {description !== undefined && (
          <span
            style={{
              fontFamily: "Inter, Geist",
              fontSize: 28,
              lineHeight: 1.4,
              color: "#a1a4a5",
              lineClamp: 2,
              textWrap: "pretty"
            }}
          >
            {description}
          </span>
        )}
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 44,
          paddingTop: 24,
          borderTop: `1px solid ${line}`,
          fontFamily: "Commit Mono",
          fontSize: 20,
          color: fg3
        }}
      >
        namera.ai{path === "/" ? "" : path}
      </div>
    </div>
  )
}
