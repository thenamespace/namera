import { useEffect, useId, useState } from "react"

/* Mermaid diagrams in MDX. ```mermaid blocks become `<Mermaid chart="…" />` at build (Fumadocs' remark plugin); the
   chart is drawn in the browser. Mermaid itself is large, so it loads only on pages that have a diagram, and the
   frame holds its place meanwhile. The theme follows the site: ink panels, fine lines, Inter and JetBrains Mono. */

const theme = {
  darkMode: true,
  background: "#000000",
  fontFamily: "'ABC Favorit', 'Inter Variable', sans-serif",
  fontSize: "14px",
  primaryColor: "#141517",
  primaryTextColor: "#f0f0f0",
  primaryBorderColor: "#3a3e46",
  secondaryColor: "#18191c",
  tertiaryColor: "#0e0f11",
  lineColor: "#6e7679",
  textColor: "#a1a4a5",
  mainBkg: "#141517",
  nodeBorder: "#3a3e46",
  clusterBkg: "#0e0f11",
  clusterBorder: "#1c2023",
  edgeLabelBackground: "#0e0f11",
  // Sequence diagrams.
  actorBkg: "#141517",
  actorBorder: "#3a3e46",
  actorTextColor: "#f0f0f0",
  actorLineColor: "#2a2e33",
  signalColor: "#a1a4a5",
  signalTextColor: "#f0f0f0",
  labelBoxBkgColor: "#141517",
  labelBoxBorderColor: "#3a3e46",
  labelTextColor: "#f0f0f0",
  noteBkgColor: "#18191c",
  noteBorderColor: "#2a2e33",
  noteTextColor: "#c9cbce",
  activationBkgColor: "#18191c",
  activationBorderColor: "#3a3e46",
  sequenceNumberColor: "#000000",
  // State diagrams.
  labelColor: "#f0f0f0",
  altBackground: "#0e0f11"
}

export function Mermaid({ chart }: { readonly chart: string }) {
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const [svg, setSvg] = useState<string | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    import("mermaid")
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({
          startOnLoad: false,
          theme: "base",
          themeVariables: theme,
          securityLevel: "strict",
          fontFamily: theme.fontFamily,
          sequence: { mirrorActors: false, messageFontWeight: 400, actorFontWeight: 500 },
          flowchart: { curve: "basis", padding: 16 }
        })
        const { svg } = await mermaid.render(id, chart)
        if (live) setSvg(svg)
      })
      .catch(() => {
        if (live) setFailed(true)
      })
    return () => {
      live = false
    }
  }, [chart, id])
  return (
    <figure className="my-6 overflow-x-auto rounded-2xl bg-ink-1 px-4 py-6 shadow-[inset_0_0_0_1px_var(--line-1)]">
      {svg !== undefined ?
        (
          // Mermaid's own output, rendered from the page's chart with securityLevel "strict".
          <div
            className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) :
        failed ?
        <pre className="m-0 font-mono text-[12.5px] text-fg-3">{chart}</pre> :
        <div aria-hidden="true" className="h-48" />}
      <figcaption className="sr-only">{chart}</figcaption>
    </figure>
  )
}
