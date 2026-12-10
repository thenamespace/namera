import * as Effect from "effect/Effect"
import * as Hex from "ox/Hex"

import * as core from "../../internal/core/leanSphincs/scheme.ts"
import { refOf, type Store } from "../../internal/keystore.ts"
import { run } from "../../internal/promise.ts"
import * as KeystoreError from "../KeystoreError.ts"
import type { Owner } from "../LeanSphincs.ts"

/** @internal */
export const toOwner = (secretKey: Uint8Array): Owner => {
  const signer = core.signer(secretKey)
  return {
    type: "leanSphincs",
    publicKey: Hex.fromBytes(signer.publicKey),
    // Signing is synchronous; the Promise only gives every owner the same shape.
    sign: ({ hash }) => Promise.resolve().then(() => Hex.fromBytes(core.signHash(signer, Hex.toBytes(hash))))
  }
}

/** @internal */
export const fromKeystore = (store: Store, id: string): Effect.Effect<Owner, KeystoreError.KeystoreError> =>
  Effect.gen(function*() {
    const key = yield* store.get(id)
    if (key.curve !== "lean-sphincs") {
      return yield* KeystoreError.curveUnsupported({
        store: refOf(store),
        curve: key.curve,
        supported: ["lean-sphincs"],
        detail: "a leanSPHINCS owner signs with a lean-sphincs key"
      })
    }
    return {
      type: "leanSphincs",
      publicKey: key.publicKey,
      sign: ({ hash }) => run(store.sign(id, hash, { type: "digest" }))
    } satisfies Owner
  })
