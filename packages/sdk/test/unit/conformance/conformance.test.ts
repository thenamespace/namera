import { assert, describe, it } from "@effect/vitest"
import * as PromiseApi from "@namera-ai/sdk"
import * as PromiseBrowser from "@namera-ai/sdk/browser"
import * as EffectApi from "@namera-ai/sdk/effect"
import * as EffectBrowser from "@namera-ai/sdk/effect/browser"
import * as EffectNode from "@namera-ai/sdk/effect/node"
import * as PromiseNode from "@namera-ai/sdk/node"

import { assertSameFailure, assertSameValue, offline, table } from "../../fixtures/conformance.fixture.ts"

// Calls marked `onChain` run in test/chain/conformance.
const rows = table(offline)

const exportsOf = (api: Record<string, unknown>) =>
  Object.entries(api).flatMap(([module, members]) =>
    Object.entries(members as Record<string, unknown>).map(([name, value]) => [`${module}.${name}`, value] as const)
  )

// Services and their layers exist only in the Effect API: a Promise has no context to provide them in.
const effectOnly = {
  root: ["Keystore.CurrentKeystore", "Keystore.layer", "Keystore.layerEncryptedJson", "Keystore.layerMemory"],
  node: ["Keystore.layerFile", "Keystore.layerOsKeychain"],
  browser: ["Keystore.layerWebCrypto"]
}

const namesOf = (api: Record<string, unknown>, without: ReadonlyArray<string> = []) =>
  exportsOf(api).map(([name]) => name).filter((name) => !without.includes(name)).sort()

describe("the Promise and Effect APIs", () => {
  it("export the same modules and names, besides the Effect API's services and layers", () => {
    assert.deepStrictEqual(namesOf(EffectApi, effectOnly.root), namesOf(PromiseApi))
    assert.deepStrictEqual(namesOf(EffectNode, effectOnly.node), namesOf(PromiseNode))
    assert.deepStrictEqual(namesOf(EffectBrowser, effectOnly.browser), namesOf(PromiseBrowser))
  })

  it("share every export that has no conformance row", () => {
    const promise = new Map(exportsOf(PromiseApi))
    const differing = exportsOf(EffectApi)
      .filter(([name, value]) => !effectOnly.root.includes(name) && promise.get(name) !== value)
      .map(([name]) => name)

    assert.deepStrictEqual(differing.sort(), Object.keys(rows).sort())
    for (const [effect, promise] of [[EffectNode, PromiseNode], [EffectBrowser, PromiseBrowser]] as const) {
      const shared = new Map(exportsOf(promise))
      for (const [name, value] of exportsOf(effect)) {
        if (shared.has(name)) assert.strictEqual(value, shared.get(name), name)
      }
    }
  })

  for (const [name, row] of Object.entries(rows)) {
    if (row.kind === "sync") {
      it(`agree on ${name}`, row.check)
      continue
    }

    const { failure, success } = row
    if (failure.onChain !== true) {
      it(`agree on ${name}: the same failure, and an abort before the call rejects with its reason`, () =>
        assertSameFailure(failure))
    }
    if (success !== undefined && success.onChain !== true) {
      it(`agree on ${name}: the same value`, () => assertSameValue(success))
    }
  }
})
