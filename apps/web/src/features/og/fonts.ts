import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { Renderer } from "takumi-js/node"

// Fonts for OG images: the site's own faces. Builds and prerendering read them from their Fontsource packages (the app
// root is the working directory); the production image copies them to `og-fonts/` beside the server (see Dockerfile).

const fontsource = (pkg: string, file: string) => [
  join(process.cwd(), "node_modules", pkg, "files", file),
  join(process.cwd(), "og-fonts", file)
]

const readFirst = async (paths: ReadonlyArray<string>) => {
  for (const path of paths) {
    const data = await readFile(path).catch(() => undefined)
    if (data !== undefined) return data
  }
  return undefined
}

const files: ReadonlyArray<readonly [name: string, paths: ReadonlyArray<string>, weight: number]> = [
  ["Instrument Serif", fontsource("@fontsource/instrument-serif", "instrument-serif-latin-400-normal.woff2"), 400],
  ["Inter", fontsource("@fontsource-variable/inter", "inter-latin-wght-normal.woff2"), 500],
  ["JetBrains Mono", fontsource("@fontsource-variable/jetbrains-mono", "jetbrains-mono-latin-wght-normal.woff2"), 400]
]

let renderer: Promise<Renderer> | undefined

/** One renderer for every image, with each font registered once. */
export function ogRenderer(): Promise<Renderer> {
  renderer ??= (async () => {
    const instance = new Renderer()
    await Promise.all(
      files.map(async ([name, paths, weight]) => {
        const data = await readFirst(paths)
        if (data !== undefined) await instance.registerFont({ name, data, weight })
      })
    )
    return instance
  })()
  return renderer
}
