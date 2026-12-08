import type { ComponentType } from "react"
import type { ArtObjectMeta } from "./shared.ts"

/*
 * Hand-modelled objects for editorial art, one per file in this folder: a default-exported component (one unit
 * tall, facing +z, centred) and a `meta` with its name and group. Each is built from its own outline, not an
 * icon: polished frames, recessed brushed faces, real cut-outs, rounded bevels.
 */

interface ObjectModule {
  readonly default: ComponentType
  readonly meta: ArtObjectMeta
}

const modules = import.meta.glob<ObjectModule>(["./*.tsx", "!./index.tsx"], { eager: true })

export const ART_OBJECTS: Readonly<Record<string, ObjectModule>> = Object.fromEntries(
  Object.entries(modules).map(([path, module]) => [path.replace(/^\.\/|\.tsx$/g, ""), module])
)
