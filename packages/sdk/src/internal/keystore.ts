import * as Clock from "effect/Clock"
import * as Effect from "effect/Effect"
import * as Predicate from "effect/Predicate"
import * as Result from "effect/Result"
import * as OxKeystore from "ox/Keystore"

import type { Key } from "../keys/Key.ts"
import * as KeystoreError from "../keys/KeystoreError.ts"
import * as core from "./core/key/key.ts"
import * as normalize from "./core/key/normalize.ts"
import { isNameraError } from "./nameraError.ts"
import { run } from "./promise.ts"
import { type LocalAccount, localAccount, type SignRequest } from "./viem/account.ts"

export type { SignRequest }

const TypeId = "~@namera-ai/sdk/keys/Keystore" as const

/** Which kind of store holds the keys. */
export type StoreType = KeystoreError.StoreRef["type"]

/**
 * A key store: where keys live and sign. Private keys never leave it.
 */
export interface Store {
  readonly [TypeId]: typeof TypeId
  readonly type: StoreType
  /** A custom store's name, for errors. */
  readonly name?: string | undefined
  readonly curves: ReadonlyArray<core.Curve>
  /**
   * How `sign` treats the digest: as it is (undefined), or hashed with SHA-256 first (`"sha256"`), as WebCrypto always
   * does. A verifier must check the signature against the same value.
   */
  readonly prehash?: "sha256" | undefined
  readonly create: (options: {
    readonly curve: core.Curve
    readonly label?: string | undefined
  }) => Effect.Effect<Key, KeystoreError.KeystoreError>
  readonly get: (id: string) => Effect.Effect<Key, KeystoreError.KeystoreError>
  readonly list: Effect.Effect<ReadonlyArray<Key>, KeystoreError.KeystoreError>
  readonly remove: (id: string) => Effect.Effect<void, KeystoreError.KeystoreError>
  /** Signs a 32-byte digest. `request` says what the digest is of, for stores that log or ask for approval. */
  readonly sign: (
    id: string,
    digest: `0x${string}`,
    request?: SignRequest
  ) => Effect.Effect<`0x${string}`, KeystoreError.KeystoreError>
  readonly toJson?: Effect.Effect<string, KeystoreError.KeystoreError> | undefined
}

/** The `StoreRef` errors about a store carry. @internal */
export const refOf = (
  store: { readonly type: StoreType; readonly name?: string | undefined }
): KeystoreError.StoreRef => store.name === undefined ? { type: store.type } : { type: store.type, name: store.name }

/** @internal */
export const isStore = (u: unknown): u is Store => Predicate.hasProperty(u, TypeId)

const isDigest = (digest: string) => /^0x[0-9a-fA-F]{64}$/.test(digest)

/**
 * Checks a request against the store before it reaches the backend: the curve is supported and the digest is 32 bytes.
 *
 * @internal
 */
export const make = (store: Omit<Store, typeof TypeId>): Store => ({
  ...store,
  [TypeId]: TypeId,
  create: (options) =>
    store.curves.includes(options.curve)
      ? store.create(options)
      : Effect.fail(
        KeystoreError.curveUnsupported({ store: refOf(store), curve: options.curve, supported: store.curves })
      ),
  sign: (id, digest, request) =>
    isDigest(digest)
      ? store.sign(id, digest, request)
      : Effect.fail(KeystoreError.invalidDigest({ store: refOf(store), digest }))
})

/**
 * A new key's public data, with a fresh id and the current time.
 *
 * @internal
 */
export const newKey = (
  options: { readonly curve: core.Curve; readonly label?: string | undefined; readonly publicKey: `0x${string}` }
) =>
  Effect.map(Clock.currentTimeMillis, (millis): Key => ({
    id: globalThis.crypto.randomUUID(),
    label: options.label,
    curve: options.curve,
    publicKey: options.publicKey,
    createdAt: Math.floor(millis / 1000)
  }))

/**
 * Keys in memory for the process's lifetime, on every curve.
 *
 * @internal
 */
export const memory = (): Store => {
  const keys = new Map<string, { readonly key: Key; readonly privateKey: `0x${string}` }>()
  const ref = { type: "memory" } as const
  const entry = (id: string) =>
    Effect.suspend(() => {
      const found = keys.get(id)
      return found === undefined ? Effect.fail(KeystoreError.notFound({ store: ref, id })) : Effect.succeed(found)
    })

  return make({
    type: "memory",
    curves: core.curves,
    create: Effect.fnUntraced(function*({ curve, label }) {
      const privateKey = core.generate(curve)
      const key = yield* newKey({ curve, label, publicKey: core.publicKey(curve, privateKey) })
      keys.set(key.id, { key, privateKey })
      return key
    }),
    get: (id) => Effect.map(entry(id), ({ key }) => key),
    list: Effect.sync(() => Array.from(keys.values(), ({ key }) => key)),
    remove: (id) => Effect.map(entry(id), () => void keys.delete(id)),
    sign: (id, digest) => Effect.map(entry(id), ({ key, privateKey }) => core.sign(key.curve, privateKey, digest))
  })
}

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
 * A custom backend's operations as Effects. `create`, `list` and `remove` are optional: a store whose keys are
 * provisioned elsewhere (a KMS, a wallet provider) omits them.
 *
 * @internal
 */
export interface Backend {
  readonly name?: string | undefined
  readonly curves: ReadonlyArray<core.Curve>
  readonly create?:
    | ((options: {
      readonly curve: core.Curve
      readonly label?: string | undefined
    }) => Effect.Effect<Key, KeystoreError.KeystoreError>)
    | undefined
  readonly get: (id: string) => Effect.Effect<Key, KeystoreError.KeystoreError>
  readonly list?: Effect.Effect<ReadonlyArray<Key>, KeystoreError.KeystoreError> | undefined
  readonly remove?: ((id: string) => Effect.Effect<void, KeystoreError.KeystoreError>) | undefined
  readonly sign: (
    id: string,
    digest: `0x${string}`,
    request: SignRequest
  ) => Effect.Effect<`0x${string}`, KeystoreError.KeystoreError>
}

/**
 * A store on a custom backend. Public keys it returns are normalized (compressed, raw `x ‖ y` and SubjectPublicKeyInfo
 * DER accepted) and checked to be on the curve; signatures are normalized (DER, 64 or 65 bytes; low `s`; secp256k1
 * `v` recovered from the public key) and verified against the key, so a wrong key or digest fails here, not on chain.
 *
 * @internal
 */
export const fromEffects = (backend: Backend): Store => {
  const ref = refOf({ type: "custom", name: backend.name })
  // Public keys don't change, so signing doesn't ask the backend for the key each time.
  const known = new Map<string, Key>()

  const checked = (key: Key) =>
    Effect.suspend(() => {
      const publicKey = normalize.publicKey(key.curve, key.publicKey)
      if (publicKey === undefined) {
        return Effect.fail(KeystoreError.invalidKey({ store: ref, id: key.id, curve: key.curve }))
      }
      const normalized = { ...key, publicKey }
      known.set(key.id, normalized)
      return Effect.succeed(normalized)
    })
  const unsupported = (operation: "create" | "list" | "remove") =>
    Effect.fail(KeystoreError.unsupported({ store: ref, operation }))
  const keyOf = (id: string) =>
    Effect.suspend(() => {
      const key = known.get(id)
      return key === undefined ? Effect.flatMap(backend.get(id), checked) : Effect.succeed(key)
    })

  return make({
    type: "custom",
    name: backend.name,
    curves: backend.curves,
    create: (options) =>
      backend.create === undefined ? unsupported("create") : Effect.flatMap(backend.create(options), checked),
    get: (id) => Effect.flatMap(backend.get(id), checked),
    list: backend.list === undefined
      ? unsupported("list")
      : Effect.flatMap(backend.list, (keys) => Effect.forEach(keys, checked)),
    remove: (id) =>
      backend.remove === undefined
        ? unsupported("remove")
        : Effect.map(backend.remove(id), () => void known.delete(id)),
    sign: Effect.fnUntraced(function*(id, digest, request = { type: "digest" }) {
      const key = yield* keyOf(id)
      const signature = yield* backend.sign(id, digest, request)
      const normalized = normalize.signature(key.curve, { publicKey: key.publicKey, payload: digest, signature })
      if (normalized === undefined) return yield* KeystoreError.invalidSignature({ store: ref, id })
      return normalized
    })
  })
}

/** What a Promise backend's operations receive besides their arguments. @internal */
export interface Context {
  readonly signal: AbortSignal
}

/**
 * A custom backend's operations as Promises. Each receives an `AbortSignal` that aborts when the caller stops waiting.
 *
 * @internal
 */
export interface PromiseBackend {
  readonly name?: string | undefined
  readonly curves: ReadonlyArray<core.Curve>
  readonly create?:
    | ((options: { readonly curve: core.Curve; readonly label?: string | undefined }, context: Context) => Promise<Key>)
    | undefined
  readonly get: (id: string, context: Context) => Promise<Key>
  readonly list?: ((context: Context) => Promise<ReadonlyArray<Key>>) | undefined
  readonly remove?: ((id: string, context: Context) => Promise<void>) | undefined
  readonly sign: (
    id: string,
    digest: `0x${string}`,
    context: Context & { readonly request: SignRequest }
  ) => Promise<`0x${string}`>
}

/**
 * A store whose methods return Promises. A failure that is not a `KeystoreError` becomes one (`Unavailable`), with
 * the backend's error as cause.
 *
 * @internal
 */
export const fromPromises = (backend: PromiseBackend): Store => {
  const ref = refOf({ type: "custom", name: backend.name })
  const lift = <A>(f: (context: Context) => Promise<A>) =>
    Effect.tryPromise({
      try: (signal) => f({ signal }),
      catch: (cause) =>
        KeystoreError.isKeystoreError(cause) || isNameraError(cause)
          ? (cause as KeystoreError.KeystoreError)
          : KeystoreError.unavailable({ store: ref, detail: "the custom store failed", cause })
    })
  const { create, list, remove } = backend
  return fromEffects({
    name: backend.name,
    curves: backend.curves,
    create: create === undefined ? undefined : (options) => lift((context) => create(options, context)),
    get: (id) => lift((context) => backend.get(id, context)),
    list: list === undefined ? undefined : lift((context) => list(context)),
    remove: remove === undefined ? undefined : (id) => lift((context) => remove(id, context)),
    sign: (id, digest, request) => lift((context) => backend.sign(id, digest, { ...context, request }))
  })
}

/**
 * The encrypted export of an `encryptedJson` store.
 *
 * @internal
 */
export const toJson = (store: Store): Effect.Effect<string, KeystoreError.KeystoreError> =>
  store.toJson ?? Effect.fail(KeystoreError.unsupported({ store: refOf(store), operation: "toJson" }))

/**
 * A viem local account that signs with a secp256k1 key in the store.
 *
 * @internal
 */
export const toAccount = (store: Store, id: string): Effect.Effect<LocalAccount, KeystoreError.KeystoreError> =>
  Effect.gen(function*() {
    const key = yield* store.get(id)
    if (key.curve !== "secp256k1") {
      return yield* KeystoreError.curveUnsupported({
        store: refOf(store),
        curve: key.curve,
        supported: ["secp256k1"],
        detail: "viem accounts sign with secp256k1 keys"
      })
    }
    return localAccount({
      address: core.evmAddress(key.publicKey),
      publicKey: key.publicKey,
      sign: (hash, request) => run(store.sign(id, hash, request))
    })
  })
