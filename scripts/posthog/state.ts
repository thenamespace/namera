/*
 * The ids of the objects a run created or found, kept in `.state/<host>-<project>.json` so the next run updates them
 * in place. Losing the file is safe: objects are then found by exact name (and the description prefix).
 */
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Path from "effect/Path"
import * as Predicate from "effect/Predicate"
import * as Result from "effect/Result"
import * as Schema from "effect/Schema"

const Ids = Schema.Record(Schema.String, Schema.Number)

export const State = Schema.Struct({
  actions: Ids,
  cohorts: Ids,
  dashboards: Ids,
  /** Keyed `<dashboard>/<insight>`. */
  insights: Ids,
  /** Section header tiles, keyed `<dashboard>/<section>`. */
  texts: Ids
})

/** Mutable while a run records ids; written back after each change. */
export type State = { -readonly [K in keyof typeof State.Type]: Record<string, number> }

export const emptyState = (): State => ({ actions: {}, cohorts: {}, dashboards: {}, insights: {}, texts: {} })

const StateJson = Schema.fromJsonString(Schema.Struct({
  actions: Schema.optionalKey(Ids),
  cohorts: Schema.optionalKey(Ids),
  dashboards: Schema.optionalKey(Ids),
  insights: Schema.optionalKey(Ids),
  texts: Schema.optionalKey(Ids)
}))

/** The state file of `projectId` on `host`. */
export const stateFile = (dir: string, host: string, projectId: string): string =>
  `${dir}/${new URL(host).hostname}-${projectId}.json`

/** The state in `file`, or an empty one when there is none yet. */
export const readState = Effect.fn("posthog.readState")(function*(file: string) {
  const fs = yield* FileSystem.FileSystem
  if (!(yield* fs.exists(file))) return emptyState()
  const saved = yield* fs.readFileString(file).pipe(Effect.flatMap(Schema.decodeUnknownEffect(StateJson)))
  return { ...emptyState(), ...saved } as State
})

export const writeState = Effect.fn("posthog.writeState")(function*(file: string, state: State) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  yield* fs.makeDirectory(path.dirname(file), { recursive: true })
  yield* fs.writeFileString(file, `${JSON.stringify(state, null, 2)}\n`)
})

/** How an object is written: PATCH an id from the state or found by name, else POST a new one. */
export type UpsertTarget =
  | { readonly _tag: "Update"; readonly id: number; readonly from: "state" | "name" }
  | { readonly _tag: "Create" }

/** The stored id wins, then an object found by name; otherwise the object is created. */
export const upsertTarget = (storedId: number | undefined, namedId: number | undefined): UpsertTarget => {
  if (storedId !== undefined) return { _tag: "Update", id: storedId, from: "state" }
  if (namedId !== undefined) return { _tag: "Update", id: namedId, from: "name" }
  return { _tag: "Create" }
}

/** The id of the live object named `name` that this command owns, if any. */
export const findOwned = (
  rows: ReadonlyArray<
    { readonly id: number; readonly name?: unknown; readonly description?: unknown; readonly deleted?: unknown }
  >,
  name: string,
  isOwned: (row: { readonly description?: unknown }) => boolean
): number | undefined => rows.find((row) => row.name === name && row.deleted !== true && isOwned(row))?.id

const REF = /^@(action|cohort):(.+)$/

/**
 * `value` with every "@action:key" / "@cohort:key" string replaced by the id in `state`; fails with the references
 * that have none (their step has not run).
 */
export const resolveRefs = (value: unknown, state: State): Result.Result<unknown, ReadonlyArray<string>> => {
  const missing: Array<string> = []
  const resolve = (current: unknown): unknown => {
    if (Predicate.isString(current)) {
      const match = REF.exec(current)
      if (match === null) return current
      const [, kind = "", key = ""] = match
      const id = (kind === "action" ? state.actions : state.cohorts)[key]
      if (id === undefined) missing.push(`${kind} ${key}`)
      return id
    }
    if (Array.isArray(current)) return current.map(resolve)
    if (Predicate.isObject(current)) {
      return Object.fromEntries(
        Object.entries(current).filter(([, field]) => field !== undefined).map(([key, field]) => [key, resolve(field)])
      )
    }
    return current
  }
  const resolved = resolve(value)
  return missing.length === 0 ? Result.succeed(resolved) : Result.fail(missing)
}
