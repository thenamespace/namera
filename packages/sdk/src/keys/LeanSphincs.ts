/**
 * leanSPHINCS keys: post-quantum, stateless hash-based signatures as Ethereum specifies them
 * (`ethereum/lean-sphincs`, `leanSPHINCS:n18:h5.5.18:k16a10w16v36T340`), and the owners they make for Kernel accounts
 * through `LeanSphincsValidator`.
 *
 * **Details**
 *
 * A secret key is a 32-byte seed, a public key 36 bytes (`P ‖ root`) and a signature 5,646 bytes. A 32-byte hash is
 * signed as the 36-byte message `hash ‖ 0x00000000`, as `LeanSphincsValidator` checks it. Keys and signatures are
 * byte-for-byte those of the specification's reference implementation, in its standard profile: the same seed gives
 * the same public key and, signing is deterministic, the same signatures. A key signs at most 340,000 messages.
 *
 * Generating a key builds the kept part of its top tree (1,024 one-time keys, about 560,000 Keccak calls, under a
 * second in Node); each signature rebuilds the trees below it (about a tenth of a second). The top trees of the keys
 * used last are kept, so signing again with a key skips them.
 *
 * @stability experimental
 * @since 2.0.0
 */
import * as Predicate from "effect/Predicate"
import * as Bytes from "ox/Bytes"
import * as Hex from "ox/Hex"

import * as core from "../internal/core/leanSphincs/scheme.ts"
import { run, type RunOptions } from "../internal/promise.ts"
import * as internal from "./internal/leanSphincs.ts"
import type * as Keystore from "./Keystore.ts"
import type * as KeystoreError from "./KeystoreError.ts"

/**
 * A leanSPHINCS owner of a Kernel account: its public key, and how it signs a 32-byte hash. `toOwner` makes one from
 * a secret key, `fromKeystore` from a `lean-sphincs` key in a store; any signer that returns the key's 5,646-byte
 * signatures of `hash ‖ 0x00000000` can be one.
 *
 * @stability experimental
 * @category models
 * @since 2.0.0
 */
export interface Owner {
  readonly type: "leanSphincs"
  /** `P ‖ root`, 36 bytes. */
  readonly publicKey: `0x${string}`
  /** Signs a 32-byte hash: its 5,646-byte signature of `hash ‖ 0x00000000`. */
  readonly sign: (options: { readonly hash: `0x${string}` }) => Promise<`0x${string}`>
}

/**
 * Checks whether a value is a leanSPHINCS `Owner`.
 *
 * @stability experimental
 * @category guards
 * @since 2.0.0
 */
export const isOwner = (u: unknown): u is Owner =>
  Predicate.hasProperty(u, "type") && u.type === "leanSphincs"
  && Predicate.hasProperty(u, "publicKey") && Predicate.isString(u.publicKey)
  && Predicate.hasProperty(u, "sign") && Predicate.isFunction(u.sign)

const bytes = (name: string, value: string, length: number): Uint8Array => {
  if (!Hex.validate(value, { strict: true }) || Hex.size(value) !== length) {
    throw new RangeError(`a leanSPHINCS ${name} is ${length} bytes of hex`)
  }
  return Bytes.fromHex(value)
}

/**
 * Returns a new random secret key: a 32-byte seed from the platform's secure random source.
 *
 * @stability experimental
 * @category constructors
 * @since 2.0.0
 */
export const randomSecretKey = (): `0x${string}` => Hex.random(32)

/**
 * Returns a secret key's public key, `P ‖ root` (36 bytes).
 *
 * **Gotchas**
 *
 * Throws `RangeError` for a secret key that is not 32 bytes of hex.
 *
 * **Example** (A key's public key)
 *
 * ```ts import.meta.vitest
 * import { LeanSphincs } from "@namera-ai/sdk"
 *
 * const secretKey = `0x${"00".repeat(32)}` as const
 *
 * LeanSphincs.getPublicKey({ secretKey }) // => "0xbfa620a555fbb192a36d609f2004d659b720b63e4d20df2634c6115701c4ffffa4897b29"
 * ```
 *
 * @stability experimental
 * @category getters
 * @since 2.0.0
 */
export const getPublicKey = (options: { readonly secretKey: `0x${string}` }): `0x${string}` =>
  Hex.fromBytes(core.signerOf(bytes("secret key", options.secretKey, 32)).publicKey)

/**
 * Signs a 32-byte payload: the 5,646-byte signature of `payload ‖ 0x00000000`, deterministic in the key and the
 * payload.
 *
 * **Gotchas**
 *
 * Throws `RangeError` for a secret key or payload that is not 32 bytes of hex.
 *
 * @stability experimental
 * @category signing
 * @since 2.0.0
 */
export const sign = (options: { readonly payload: `0x${string}`; readonly secretKey: `0x${string}` }): `0x${string}` =>
  Hex.fromBytes(
    core.signHash(core.signerOf(bytes("secret key", options.secretKey, 32)), bytes("payload", options.payload, 32))
  )

/**
 * Checks a signature of a 32-byte payload against a public key, as `LeanSphincsValidator` does. Malformed inputs are
 * not valid.
 *
 * **Example** (Signing and verifying)
 *
 * ```ts import.meta.vitest
 * import { LeanSphincs } from "@namera-ai/sdk"
 *
 * const secretKey = LeanSphincs.randomSecretKey()
 * const publicKey = LeanSphincs.getPublicKey({ secretKey })
 * const payload = `0x${"5a".repeat(32)}` as const
 * const signature = LeanSphincs.sign({ payload, secretKey })
 *
 * LeanSphincs.verify({ payload, publicKey, signature }) // => true
 * ```
 *
 * @stability experimental
 * @category signing
 * @since 2.0.0
 */
export const verify = (
  options: { readonly payload: `0x${string}`; readonly publicKey: `0x${string}`; readonly signature: `0x${string}` }
): boolean =>
  [options.payload, options.publicKey, options.signature].every((value) => Hex.validate(value, { strict: true }))
  && core.verifyHash(Bytes.fromHex(options.publicKey), Bytes.fromHex(options.payload), Bytes.fromHex(options.signature))

/**
 * Returns the owner a secret key makes: it signs in this process, building the key's top tree now.
 *
 * **Gotchas**
 *
 * Throws `RangeError` for a secret key that is not 32 bytes of hex.
 *
 * **Example** (A post-quantum Kernel account)
 *
 * ```ts
 * import { KernelAccount, LeanSphincs } from "@namera-ai/sdk"
 * import { createPublicClient, http } from "viem"
 * import { baseSepolia } from "viem/chains"
 *
 * const client = createPublicClient({ chain: baseSepolia, transport: http() })
 * const owner = LeanSphincs.toOwner(LeanSphincs.randomSecretKey())
 * const account = await KernelAccount.from({ client, owner })
 * ```
 *
 * @stability experimental
 * @category conversions
 * @since 2.0.0
 */
export const toOwner = (secretKey: `0x${string}`): Owner => internal.toOwner(bytes("secret key", secretKey, 32))

/**
 * Returns the owner a `lean-sphincs` key in a store makes: the store signs, and the key never leaves it.
 *
 * **Example** (A stored post-quantum owner)
 *
 * ```ts
 * import { KernelAccount, Keystore, LeanSphincs } from "@namera-ai/sdk"
 * import { createPublicClient, http } from "viem"
 * import { baseSepolia } from "viem/chains"
 *
 * const client = createPublicClient({ chain: baseSepolia, transport: http() })
 * const store = Keystore.memory()
 * const key = await Keystore.create(store, { curve: "lean-sphincs" })
 * const owner = await LeanSphincs.fromKeystore(store, { id: key.id })
 * const account = await KernelAccount.from({ client, owner })
 * ```
 *
 * @stability experimental
 * @category conversions
 * @since 2.0.0
 */
export function fromKeystore(store: Keystore.Keystore, options: fromKeystore.Options): Promise<Owner> {
  return run(internal.fromKeystore(store, options.id), options)
}

/**
 * Types of `LeanSphincs.fromKeystore`.
 *
 * @stability experimental
 * @since 2.0.0
 */
export declare namespace fromKeystore {
  /**
   * The key's id.
   *
   * @stability experimental
   * @category utility types
   * @since 2.0.0
   */
  export interface Options extends RunOptions {
    readonly id: string
  }
  /**
   * The errors `LeanSphincs.fromKeystore` can fail with: the key is missing, or not a `lean-sphincs` key.
   *
   * @stability experimental
   * @category utility types
   * @since 2.0.0
   */
  export type ErrorType = KeystoreError.KeystoreError
}
