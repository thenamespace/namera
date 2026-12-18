/**
 * The Effect form of `LeanSphincs`: post-quantum leanSPHINCS keys and the Kernel owners they make, with a stored key's
 * owner failing in the error channel.
 *
 * @stability experimental
 * @since 2.0.0
 */
import type * as Effect from "effect/Effect"

import type { Store } from "../../internal/keystore.ts"
import * as internal from "../../keys/internal/leanSphincs.ts"
import type * as KeystoreError from "../../keys/KeystoreError.ts"
import * as LeanSphincs_ from "../../keys/LeanSphincs.ts"

/**
 * A leanSPHINCS owner of a Kernel account.
 *
 * @stability experimental
 * @category models
 * @since 2.0.0
 */
export type Owner = LeanSphincs_.Owner

/**
 * Checks whether a value is a leanSPHINCS `Owner`.
 *
 * @stability experimental
 * @category guards
 * @since 2.0.0
 */
export const isOwner: (u: unknown) => u is Owner = LeanSphincs_.isOwner

/**
 * Returns a new random secret key.
 *
 * @stability experimental
 * @category constructors
 * @since 2.0.0
 */
export const randomSecretKey: () => `0x${string}` = LeanSphincs_.randomSecretKey

/**
 * Returns a secret key's public key, `P ‖ root` (36 bytes).
 *
 * @stability experimental
 * @category getters
 * @since 2.0.0
 */
export const getPublicKey: (options: { readonly secretKey: `0x${string}` }) => `0x${string}` = LeanSphincs_.getPublicKey

/**
 * Signs a 32-byte payload: the 5,646-byte signature of `payload ‖ 0x00000000`.
 *
 * @stability experimental
 * @category signing
 * @since 2.0.0
 */
export const sign: (options: { readonly payload: `0x${string}`; readonly secretKey: `0x${string}` }) => `0x${string}` =
  LeanSphincs_.sign

/**
 * Checks a signature of a 32-byte payload against a public key.
 *
 * @stability experimental
 * @category signing
 * @since 2.0.0
 */
export const verify: (
  options: { readonly payload: `0x${string}`; readonly publicKey: `0x${string}`; readonly signature: `0x${string}` }
) => boolean = LeanSphincs_.verify

/**
 * Returns the owner a secret key makes.
 *
 * @stability experimental
 * @category conversions
 * @since 2.0.0
 */
export const toOwner: (secretKey: `0x${string}`) => Owner = LeanSphincs_.toOwner

/**
 * Returns the owner a `lean-sphincs` key in a store makes: the store signs, and the key never leaves it.
 *
 * @stability experimental
 * @category conversions
 * @since 2.0.0
 */
export const fromKeystore = (
  store: Store,
  options: { readonly id: string }
): Effect.Effect<Owner, KeystoreError.KeystoreError> => internal.fromKeystore(store, options.id)
