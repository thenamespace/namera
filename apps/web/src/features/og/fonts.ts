import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { Renderer } from "takumi-js/node"

// Fonts for OG images. The licensed brand faces load when `public/fonts` has them; otherwise their stand-ins do
// (Takumi bundles Geist). Paths are read from the app root, where builds and prerendering run.

const root = process.cwd()
const fontsource = (pkg: string, file: string) => join(root, "node_modules", pkg, "files", file)

const files: ReadonlyArray<readonly [name: string, path: string, weight: number, style?: "italic"]> = [
  ["ABC Favorit", join(root, "public/fonts/favorit-medium.woff2"), 500],
  ["Domaine Display", join(root, "public/fonts/domaine-display-regular.woff2"), 400],
  ["Instrument Serif", fontsource("@fontsource/instrument-serif", "instrument-serif-latin-400-normal.woff2"), 400],
  ["Commit Mono", fontsource("@fontsource/commit-mono", "commit-mono-latin-400-normal.woff2"), 400],
  ["Inter", fontsource("@fontsource-variable/inter", "inter-latin-wght-normal.woff2"), 400]
]

export interface OgFonts {
  readonly renderer: Renderer
  /** Font stacks naming only the faces that loaded. */
  readonly sans: string
  readonly serif: string
}

let fonts: Promise<OgFonts> | undefined

/** One renderer for every image, with each font that exists registered once. */
export function ogFonts(): Promise<OgFonts> {
  fonts ??= (async () => {
    const renderer = new Renderer()
    const loaded = new Set<string>()
    await Promise.all(
      files.map(async ([name, path, weight, style]) => {
        const data = await readFile(path).catch(() => undefined)
        if (data === undefined) return
        await renderer.registerFont({ name, data, weight, style: style ?? "normal" })
        loaded.add(name)
      })
    )
    const stack = (...names: Array<string>) => names.filter((name) => name === "Geist" || loaded.has(name)).join(", ")
    return {
      renderer,
      sans: stack("ABC Favorit", "Geist"),
      serif: stack("Domaine Display", "Instrument Serif", "Geist")
    }
  })()
  return fonts
}
