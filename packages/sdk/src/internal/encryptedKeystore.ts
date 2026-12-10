import * as Effect from "effect/Effect"
import * as Predicate from "effect/Predicate"
import * as Result from "effect/Result"
import * as OxKeystore from "ox/Keystore"

import type { Key } from "../keys/Key.ts"
import * as KeystoreError from "../keys/KeystoreError.ts"
import * as core from "./core/key/key.ts"
import { make, newKey, refOf, type Store, type StoreType } from "./keystore.ts"

// Keys encrypted with a password (Web3 Secret Storage, through ox): the in-memory `encryptedJson` store and its
// export, and the sealing the node file store shares.

/**
 * How `encryptedJson` derives the encryption key from the password: scrypt (default `n` 262144, `r` 1, `p` 8) or
 * PBKDF2 (default 262144 iterations). Lower the cost where key derivation is slow, such as Cloudflare Workers.
 */
export type Kdf =
  | {
    readonly type: "scrypt"
    readonly n?: number | undefined
    readonly r?: number | undefined
    readonly p?: number | undefined
  }
  | { readonly type: "pbkdf2"; readonly iterations?: number | undefined }

/**
 * A key and its Web3 Secret Storage JSON.
 *
 * @internal
 */
export interface Encrypted {
  readonly key: Key
  readonly keystore: OxKeystore.Keystore
}

/**
 * Whether a value is an `Encrypted` entry. A missing `label` (JSON drops `undefined`) is allowed.
 *
 * @internal
 */
export const isEncrypted = (u: unknown): u is Encrypted =>
  Predicate.hasProperty(u, "key") && Predicate.hasProperty(u, "keystore")
  && Predicate.hasProperty(u.keystore, "crypto") && Predicate.hasProperty(u.keystore, "version")

/**
 * Restores a key read from JSON, which dropped its `label` when it was undefined.
 *
 * @internal
 */
export const restore = ({ key, keystore }: Encrypted): Encrypted => ({
  key: { ...key, label: key.label ?? undefined },
  keystore
})

/**
 * Encrypts new keys with a password and decrypts them to sign. Deriving the key from the password is the slow part, so
 * each key's derived key is kept once unlocked.
 *
 * @internal
 */
export const sealer = (options: {
  readonly password: string
  readonly kdf?: Kdf | undefined
  readonly store: { readonly type: StoreType }
}) => {
  const derived = new Map<string, OxKeystore.Key>()
  const kdf = options.kdf ?? { type: "scrypt" }

  const derive = () =>
    Effect.promise((): Promise<readonly [OxKeystore.Key, OxKeystore.DeriveOpts]> =>
      kdf.type === "scrypt"
        ? OxKeystore.scryptAsync({ password: options.password, n: kdf.n, r: kdf.r, p: kdf.p })
        : OxKeystore.pbkdf2Async({ password: options.password, iterations: kdf.iterations })
    )

  return {
    seal: Effect.fnUntraced(function*(request: { readonly curve: core.Curve; readonly label?: string | undefined }) {
      const secret = core.generate(request.curve)
      const key = yield* newKey({ ...request, publicKey: core.publicKey(request.curve, secret) })
      const [derivedKey, opts] = yield* derive()
      derived.set(key.id, derivedKey)
      return { key, keystore: OxKeystore.encrypt(secret, derivedKey, { ...opts, id: key.id }) } satisfies Encrypted
    }),
    sign: Effect.fnUntraced(function*({ key, keystore }: Encrypted, digest: `0x${string}`) {
      const derivedKey = derived.get(key.id)
        ?? (yield* Effect.promise(() => OxKeystore.toKeyAsync(keystore, { password: options.password })))
      const secret = yield* Effect.try({
        try: () => OxKeystore.decrypt(keystore, derivedKey),
        catch: (cause) => KeystoreError.locked({ store: options.store, cause })
      })
      derived.set(key.id, derivedKey)
      return core.sign(key.curve, secret, digest)
    }),
    forget: (id: string) => void derived.delete(id)
  }
}

const exportVersion = 1

const parseExport = (data: string): ReadonlyArray<Encrypted> | undefined => {
  try {
    const parsed: unknown = JSON.parse(data)
    if (!Predicate.hasProperty(parsed, "version") || parsed.version !== exportVersion) return undefined
    if (!Predicate.hasProperty(parsed, "keys") || !Array.isArray(parsed.keys)) return undefined
    return parsed.keys.every(isEncrypted) ? parsed.keys.map(restore) : undefined
  } catch {
    return undefined
  }
}

/**
 * Keys encrypted with a password (Web3 Secret Storage, through ox), on every curve. `data` loads a `toJson` export.
 *
 * @internal
 */
export const encryptedJson = (options: {
  readonly password: string
  readonly data?: string | undefined
  readonly kdf?: Kdf | undefined
}): Result.Result<Store, KeystoreError.KeystoreError> => {
  const ref = { type: "encryptedJson" } as const
  const loaded = options.data === undefined ? [] : parseExport(options.data)
  if (loaded === undefined) {
    return Result.fail(KeystoreError.unavailable({ store: ref, detail: "the data is not an encryptedJson export" }))
  }

  const keys = new Map(loaded.map((entry) => [entry.key.id, entry]))
  const { forget, seal, sign } = sealer({ password: options.password, kdf: options.kdf, store: ref })
  const entry = (id: string) =>
    Effect.suspend(() => {
      const found = keys.get(id)
      return found === undefined ? Effect.fail(KeystoreError.notFound({ store: ref, id })) : Effect.succeed(found)
    })

  return Result.succeed(make({
    type: "encryptedJson",
    curves: core.curves,
    create: (request) =>
      Effect.map(seal(request), (sealed) => {
        keys.set(sealed.key.id, sealed)
        return sealed.key
      }),
    get: (id) => Effect.map(entry(id), ({ key }) => key),
    list: Effect.sync(() => Array.from(keys.values(), ({ key }) => key)),
    remove: (id) =>
      Effect.map(entry(id), () => {
        keys.delete(id)
        forget(id)
      }),
    sign: (id, digest) => Effect.flatMap(entry(id), (found) => sign(found, digest)),
    toJson: Effect.sync(() => JSON.stringify({ version: exportVersion, keys: Array.from(keys.values()) }))
  }))
}

/**
 * The encrypted export of an `encryptedJson` store.
 *
 * @internal
 */
export const toJson = (store: Store): Effect.Effect<string, KeystoreError.KeystoreError> =>
  store.toJson ?? Effect.fail(KeystoreError.unsupported({ store: refOf(store), operation: "toJson" }))
