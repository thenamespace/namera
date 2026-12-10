import * as Predicate from "effect/Predicate"

import type { NameraError } from "../NameraError.ts"

// The marker every error family carries, kept apart from `NameraError.ts`: that module decodes failures into the
// families, so the families can't import it back.

/**
 * The marker's key and value. Not internal: every error family's declaration uses it as a property key.
 */
export const TypeId = "~@namera-ai/sdk/NameraError" as const

/** @internal */
export const isNameraError = (u: unknown): u is NameraError => Predicate.hasProperty(u, TypeId)

/**
 * A reason's message: its summary, then the detail when there is one.
 *
 * @internal
 */
export const withDetail = (summary: string, detail: string | undefined): string =>
  detail === undefined ? summary : `${summary}: ${detail}`

/**
 * A reason's optional `detail` and `cause`, set only when given.
 *
 * @internal
 */
export const reasonFields = (
  { cause, detail }: { readonly cause?: unknown; readonly detail?: string | undefined }
): { readonly detail?: string; readonly cause?: unknown } => ({
  ...(detail === undefined ? {} : { detail }),
  ...(cause === undefined ? {} : { cause })
})
