import type { ComponentType } from "react"
import type { ArtFieldMeta } from "./shared.ts"

/*
 * Pattern fields for editorial art, one per file in this folder: many objects laid on a dark floor around the origin,
 * where the overhead key pools, merged into one mesh per greyscale material and shot from above-front with depth of
 * field. A default-exported component and a `meta` with its name, camera and light.
 */

interface FieldModule {
  readonly default: ComponentType
  readonly meta: ArtFieldMeta
}

const modules = import.meta.glob<FieldModule>(["./*.tsx", "!./index.tsx"], { eager: true })

export const ART_FIELDS: Readonly<Record<string, FieldModule>> = Object.fromEntries(
  Object.entries(modules).map(([path, module]) => [path.replace(/^\.\/|\.tsx$/g, ""), module])
)
