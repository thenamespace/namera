import { ART_FIELDS } from "@namera-ai/ui/art/fields/index"
import { ART_OBJECTS } from "@namera-ai/ui/art/objects/index"

/*
 * The path-traced stills the compositions use, read from the art registries at runtime: a new object or field file
 * shows up here as soon as it exists. Its still may lag behind (rendered by hand into public/art), so every
 * consumer must cope with a missing image.
 */

export const objectStill = (id: string) => `/art/objects/${id}.webp`
export const fieldStill = (id: string) => `/art/fields/${id}.webp`
export const surfaceStill = (id: string) => `/art/surfaces/${id}.webp`

/** Stills of the generative surfaces (foundations/surfaces, `?render=<id>`), captured into public/art/surfaces. */
export const SURFACES: ReadonlyArray<ArtEntry> = [
  { id: "god-rays", name: "God rays" },
  { id: "silk", name: "Silk" },
  { id: "smoke-ring", name: "Smoke ring" },
  { id: "light-panels", name: "Light panels" },
  { id: "wave-lines", name: "Wave lines" },
  { id: "bands", name: "Bands" },
  { id: "grain-gradient", name: "Grain gradient" },
  { id: "mesh-gradient", name: "Mesh gradient" },
  { id: "dither-field", name: "Dither" },
  { id: "neural-field", name: "Neural field" },
  { id: "cells", name: "Cells" },
  { id: "ink-drops", name: "Ink drops" },
  { id: "spiral", name: "Spiral" }
]

const GROUP_ORDER = ["Security", "Money", "Agents", "Build", "Moments"]

export interface ArtEntry {
  readonly id: string
  readonly name: string
}

/** Objects by group, groups in a fixed order, objects by name. */
export function objectGroups(): ReadonlyArray<readonly [string, ReadonlyArray<ArtEntry>]> {
  const groups = new Map<string, Array<ArtEntry>>()
  for (const [id, module] of Object.entries(ART_OBJECTS)) {
    const list = groups.get(module.meta.group) ?? []
    list.push({ id, name: module.meta.name })
    groups.set(module.meta.group, list)
  }
  const rank = (group: string) => (GROUP_ORDER.includes(group) ? GROUP_ORDER.indexOf(group) : GROUP_ORDER.length)
  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([group, list]) => [group, list.sort((a, b) => a.name.localeCompare(b.name))] as const)
}

export function fieldEntries(): ReadonlyArray<ArtEntry> {
  return Object.entries(ART_FIELDS)
    .map(([id, module]) => ({ id, name: module.meta.name }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export const objectName = (id: string) => ART_OBJECTS[id]?.meta.name ?? id
export const fieldIds = () => Object.keys(ART_FIELDS)

/**
 * The first of `preferred` that is registered, else any registered object: presets name the piece they were made
 * for but still open while it is being modelled.
 */
export function pickObject(...preferred: ReadonlyArray<string>): string {
  return preferred.find((id) => id in ART_OBJECTS) ?? Object.keys(ART_OBJECTS)[0] ?? ""
}

export function pickField(...preferred: ReadonlyArray<string>): string {
  return preferred.find((id) => id in ART_FIELDS) ?? Object.keys(ART_FIELDS)[0] ?? ""
}
