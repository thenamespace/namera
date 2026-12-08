import { NodeServices } from "@effect/platform-node"
import { assert, describe, it } from "@effect/vitest"
import { Effect, FileSystem, Path, Result } from "effect"

import { isOwned } from "../../posthog/plan.ts"
import {
  emptyState,
  findOwned,
  readState,
  resolveRefs,
  stateFile,
  upsertTarget,
  writeState
} from "../../posthog/state.ts"

describe("upsertTarget", () => {
  it("prefers the stored id, then the name match, then creates", () => {
    assert.deepStrictEqual(upsertTarget(1, 2), { _tag: "Update", id: 1, from: "state" })
    assert.deepStrictEqual(upsertTarget(undefined, 2), { _tag: "Update", id: 2, from: "name" })
    assert.deepStrictEqual(upsertTarget(undefined, undefined), { _tag: "Create" })
  })
})

describe("findOwned", () => {
  it("matches the exact name among live objects this command owns", () => {
    const rows = [
      { id: 1, name: "Namera: Docs", description: "Someone else's." },
      { id: 2, name: "Namera: Docs", description: "[namera-web] Gone.", deleted: true },
      { id: 3, name: "Namera: Docs", description: "[namera-web] The docs." },
      { id: 4, name: "Namera: Docs 2", description: "[namera-web] Another." }
    ]

    assert.strictEqual(findOwned(rows, "Namera: Docs", isOwned), 3)
    assert.isUndefined(findOwned(rows, "Namera: Blog", isOwned))
  })
})

describe("resolveRefs", () => {
  it("replaces references with ids and drops undefined fields", () => {
    const state = { ...emptyState(), actions: { conversion: 7 }, cohorts: { docs_readers: 9 } }
    const resolved = resolveRefs(
      { series: [{ id: "@action:conversion", math: undefined }], properties: [{ value: "@cohort:docs_readers" }] },
      state
    )

    assert.deepStrictEqual(resolved, Result.succeed({ series: [{ id: 7 }], properties: [{ value: 9 }] }))
  })

  it("fails with every reference that has no id yet", () => {
    assert.deepStrictEqual(
      resolveRefs(["@action:a", "@cohort:b", "plain"], emptyState()),
      Result.fail(["action a", "cohort b"])
    )
  })
})

describe("state file", () => {
  it.effect("is empty before the first run and keeps ids between runs", () =>
    Effect.gen(function*() {
      const fs = yield* FileSystem.FileSystem
      const path = yield* Path.Path
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: "posthog-state-" })
      const file = stateFile(path.join(dir, ".state"), "https://eu.posthog.com", "123")

      assert.strictEqual(path.basename(file), "eu.posthog.com-123.json")
      assert.deepStrictEqual(yield* readState(file), emptyState())

      yield* writeState(file, { ...emptyState(), dashboards: { docs: 5 } })
      assert.deepStrictEqual(yield* readState(file), { ...emptyState(), dashboards: { docs: 5 } })
    }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)))
})
