import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { Renderer } from "takumi-js/node"

// Fonts for OG images: the site's faces, ABC Favorit and Domaine Display, from `public/fonts` (the working directory
// is the app root in development and the build's output in production, and both hold `public/`). The Domaine test
// files carry only basic Latin letters, digits and ",-.", so Instrument Serif stands in for any other character, and
// JetBrains Mono sets the small labels. Those two come from Fontsource in development and builds, and from `og-fonts/`
// beside the server in the production image (see Dockerfile).

const publicFont = (file: string) => [join(process.cwd(), "public", "fonts", file)]

const fontsource = (pkg: string, file: string) => [
  join(process.cwd(), "node_modules", pkg, "files", file),
  join(process.cwd(), "og-fonts", file)
]

const readFirst = async (paths: ReadonlyArray<string>) => {
  for (const path of paths) {
    const data = await readFile(path).catch(() => undefined)
    if (data !== undefined) return data
  }
  throw new Error(`OG font missing: ${paths.join(", ")}`)
}

const files: ReadonlyArray<readonly [name: string, paths: ReadonlyArray<string>, style?: "italic"]> = [
  ["ABC Favorit", publicFont("ABCFavoritVariable.ttf")],
  ["Domaine Display", publicFont("DomaineDisplayVF-Roman.ttf")],
  ["Domaine Display", publicFont("DomaineDisplayVF-Italic.ttf"), "italic"],
  ["Instrument Serif", fontsource("@fontsource/instrument-serif", "instrument-serif-latin-400-normal.woff2")],
  ["Instrument Serif", fontsource("@fontsource/instrument-serif", "instrument-serif-latin-400-italic.woff2"), "italic"],
  ["JetBrains Mono", fontsource("@fontsource-variable/jetbrains-mono", "jetbrains-mono-latin-wght-normal.woff2")]
]

/** The headline's face, with Instrument Serif for the characters the Domaine test files lack. */
export const SERIF = "Domaine Display, Instrument Serif"
export const SANS = "ABC Favorit"
export const MONO = "JetBrains Mono"

let renderer: Promise<Renderer> | undefined

/** One renderer for every image, with each font registered once. */
export function ogRenderer(): Promise<Renderer> {
  renderer ??= (async () => {
    const instance = new Renderer()
    await Promise.all(
      files.map(async ([name, paths, style]) =>
        instance.registerFont({ name, data: await readFirst(paths), ...(style ? { style } : {}) })
      )
    )
    return instance
  })()
  return renderer
}
