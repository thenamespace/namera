import type { ComponentType } from "react"
import type { ArtFieldMeta } from "./shared.ts"

/*
 * Pattern fields for editorial art, one per file in this folder: many objects packed across a wall facing the
 * camera, merged into one mesh, in satin black. A default-exported component and a `meta` with its name.
 */

interface FieldModule {
  readonly default: ComponentType
  readonly meta: ArtFieldMeta
}

const modules = import.meta.glob<FieldModule>(["./*.tsx", "!./index.tsx"], { eager: true })

export const ART_FIELDS: Readonly<Record<string, FieldModule>> = Object.fromEntries(
  Object.entries(modules).map(([path, module]) => [path.replace(/^\.\/|\.tsx$/g, ""), module])
)
