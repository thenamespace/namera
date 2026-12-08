import { CLEAR_SPACE_RATIO, type Lockup, LOCKUP_GAP } from "@namera-ai/ui/components/brand/logo"
import { MARK_HEIGHT, MARK_PATHS, MARK_WIDTH } from "@namera-ai/ui/components/brand/mark"

const SVG_NS = "http://www.w3.org/2000/svg"
const WORD = "Namera"
const FONT_SIZE = 100
const TRACKING = -0.045 // em, as the Logo component sets it

/** Geist 500, subset to the letters of "Namera", as a data URL: exported SVGs carry their own font. */
let fontPromise: Promise<string> | undefined
function wordmarkFont(): Promise<string> {
  fontPromise ??= (async () => {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=Geist:wght@500&text=${WORD}`).then((r) =>
      r.text()
    )
    const url = /url\(([^)]+)\)/.exec(css)?.[1]
    if (url === undefined) throw new Error("Could not find the Geist font file")
    const response = await fetch(url)
    const bytes = new Uint8Array(await response.arrayBuffer())
    let binary = ""
    for (const byte of bytes) binary += String.fromCharCode(byte)
    return `data:font/woff2;base64,${btoa(binary)}`
  })()
  return fontPromise
}

/** Cap height and advance width of the word at FONT_SIZE, measured with the page's loaded Geist. */
async function measureWord() {
  await document.fonts.load(`500 ${FONT_SIZE}px Geist`)
  const context = document.createElement("canvas").getContext("2d")
  if (context === null) throw new Error("Canvas is unavailable")
  context.font = `500 ${FONT_SIZE}px Geist`
  context.letterSpacing = `${TRACKING * FONT_SIZE}px`
  const cap = context.measureText("N").actualBoundingBoxAscent
  // The last letter's tracking hangs past the word; drop it so the box ends at the glyph.
  const width = context.measureText(WORD).width - TRACKING * FONT_SIZE
  return { cap, width }
}

const markGroup = (x: number, y: number, height: number, fill: string) =>
  `<g transform="translate(${x} ${y}) scale(${height / MARK_HEIGHT})" fill="${fill}">${
    MARK_PATHS.map((d) => `<path d="${d}"/>`).join("")
  }</g>`

const wordText = (x: number, baseline: number, fill: string) =>
  `<text x="${x}" y="${baseline}" fill="${fill}" font-family="Geist" font-weight="500" font-size="${FONT_SIZE}" letter-spacing="${
    TRACKING * FONT_SIZE
  }">${WORD}</text>`

/** A self-contained SVG of a logo lockup, with the minimum clear space (two bars) around it. */
export async function lockupSvg(lockup: Lockup, fill: string): Promise<string> {
  if (lockup === "mark") {
    const pad = MARK_HEIGHT * CLEAR_SPACE_RATIO
    const w = MARK_WIDTH + pad * 2
    const h = MARK_HEIGHT + pad * 2
    return `<svg xmlns="${SVG_NS}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${
      markGroup(pad, pad, MARK_HEIGHT, fill)
    }</svg>`
  }
  const [{ cap, width }, font] = await Promise.all([measureWord(), wordmarkFont()])
  const markW = (cap * MARK_WIDTH) / MARK_HEIGHT
  const pad = cap * CLEAR_SPACE_RATIO
  let body: string
  let w: number
  let h: number
  if (lockup === "horizontal") {
    const gap = LOCKUP_GAP.horizontal * FONT_SIZE
    w = markW + gap + width
    h = cap
    body = markGroup(pad, pad, cap, fill) + wordText(pad + markW + gap, pad + cap, fill)
  } else if (lockup === "stacked") {
    const gap = LOCKUP_GAP.stacked * FONT_SIZE
    w = Math.max(markW, width)
    h = cap * 2 + gap
    body = markGroup(pad + (w - markW) / 2, pad, cap, fill) + wordText(pad + (w - width) / 2, pad + h, fill)
  } else {
    w = width
    h = cap
    body = wordText(pad, pad + cap, fill)
  }
  const style = `<style>@font-face{font-family:"Geist";font-weight:500;src:url(${font}) format("woff2")}</style>`
  const vw = w + pad * 2
  const vh = h + pad * 2
  return `<svg xmlns="${SVG_NS}" viewBox="0 0 ${vw} ${vh}" width="${vw.toFixed(1)}" height="${
    vh.toFixed(1)
  }">${style}${body}</svg>`
}

/** Serialises a rendered SVG element (e.g. the app icon) as a standalone file at the given pixel size. */
export function elementSvg(element: SVGSVGElement, size: number): string {
  const copy = element.cloneNode(true) as SVGSVGElement
  copy.setAttribute("xmlns", SVG_NS)
  copy.setAttribute("width", String(size))
  copy.setAttribute("height", String(size))
  copy.removeAttribute("class")
  copy.removeAttribute("aria-hidden")
  return new XMLSerializer().serializeToString(copy)
}

/** Rasterises an SVG to PNG, `width` px wide, keeping its aspect ratio. */
export async function svgToPng(svg: string, width: number): Promise<Blob> {
  const image = new Image()
  image.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
  try {
    await image.decode()
    const height = Math.round((width * image.naturalHeight) / image.naturalWidth)
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    canvas.getContext("2d")?.drawImage(image, 0, 0, width, height)
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob === null ? reject(new Error("PNG encoding failed")) : resolve(blob)), "image/png")
    )
  } finally {
    URL.revokeObjectURL(image.src)
  }
}

export function download(data: Blob | string, filename: string) {
  const blob = typeof data === "string" ? new Blob([data], { type: "image/svg+xml" }) : data
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: filename })
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export async function copySvg(svg: string) {
  await navigator.clipboard.writeText(svg)
}

export async function copyPng(png: Promise<Blob>) {
  // Safari needs the ClipboardItem created synchronously in the gesture, with the blob still pending.
  await navigator.clipboard.write([new ClipboardItem({ "image/png": png })])
}
