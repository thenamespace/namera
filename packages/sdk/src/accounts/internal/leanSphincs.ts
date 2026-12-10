import * as LeanSphincsValidator from "@namera-ai/contracts/LeanSphincsValidator"
import * as Effect from "effect/Effect"
import * as Hex from "ox/Hex"

import * as LeanSphincs from "../../internal/core/account/leanSphincs.ts"
import type { ChainClient } from "../../internal/viem/client.ts"
import type { Owner } from "../../keys/LeanSphincs.ts"
import * as AccountError from "../AccountError.ts"

/**
 * The validator's address.
 *
 * @internal
 */
export const validator: Hex.Hex = LeanSphincsValidator.addressV1

/**
 * Whether an owner option is a leanSPHINCS owner rather than a key, a JSON-RPC wallet or passkeys.
 *
 * @internal
 */
export const isOwner = (owner: object): owner is Owner => "type" in owner && owner.type === "leanSphincs"

/**
 * Checks a leanSPHINCS owner option, or a reference to one: its public key is 36 bytes, its first 32 not all
 * zero, as LeanSphincsValidator requires.
 *
 * @internal
 */
export const fromOwner = <O extends { readonly publicKey: Hex.Hex }>(
  owner: O,
  account: AccountError.Options["account"]
): Effect.Effect<O, AccountError.AccountError> =>
  Hex.validate(owner.publicKey, { strict: true }) && Hex.size(owner.publicKey) === 36 &&
    BigInt(Hex.slice(owner.publicKey, 0, 32)) !== BigInt(0)
    ? Effect.succeed(owner)
    : Effect.fail(
      AccountError.invalidOptions({
        account,
        detail: "a leanSPHINCS public key is 36 bytes, its first 32 not all zero"
      })
    )

// The verification gas of an owner's user operation. The stub signature fails verification early, so a bundler's
// estimate is short of a real signature's cost. LeanSphincsValidator checks one in about 73,000 gas
// (contracts/snapshots/LeanSphincs.json), Kernel adds its own validation, and deploying the account about 280,000; the
// limits leave room for chains that price differently, and EntryPoint 0.7 charges only the verification gas used.
const VERIFICATION_GAS = BigInt(250_000)
const DEPLOYMENT_VERIFICATION_GAS = BigInt(700_000)

/**
 * The verification gas limit an owner's user operation needs.
 *
 * @internal
 */
export const verificationGasLimit = (operation: { readonly factory?: Hex.Hex | undefined }): bigint =>
  operation.factory === undefined ? VERIFICATION_GAS : DEPLOYMENT_VERIFICATION_GAS

/**
 * Signs a hash with the owner and checks the signature is 5,646 bytes.
 *
 * @internal
 */
export const sign = (
  owner: Owner,
  hash: Hex.Hex,
  account: AccountError.Options["account"]
): Effect.Effect<Hex.Hex, AccountError.AccountError> =>
  Effect.tryPromise({
    try: () => owner.sign({ hash }),
    catch: (cause) => AccountError.signingFailed({ account, detail: "the leanSPHINCS owner did not sign", cause })
  }).pipe(Effect.flatMap((signature) =>
    Hex.validate(signature, { strict: true }) && Hex.size(signature) === LeanSphincs.signatureLength
      ? Effect.succeed(signature)
      : Effect.fail(AccountError.signingFailed({
        account,
        detail: `a leanSPHINCS signature is ${LeanSphincs.signatureLength} bytes`
      }))
  ))

/**
 * Signs `hash` bound to the account and chain, as the validator checks it for an outside caller.
 *
 * @internal
 */
export const sign1271 = (
  owner: Owner,
  hash: Hex.Hex,
  context: { readonly client: ChainClient; readonly address: Hex.Hex }
): Effect.Effect<Hex.Hex, AccountError.AccountError> =>
  sign(
    owner,
    LeanSphincs.replaySafeHash({ validator, chainId: context.client.chain.id, account: context.address, hash }),
    { type: "kernel", address: context.address }
  )
