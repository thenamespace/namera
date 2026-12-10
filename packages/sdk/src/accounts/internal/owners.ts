import * as External from "@namera-ai/contracts/External"
import * as Effect from "effect/Effect"

import type * as ChainError from "../../ChainError.ts"
import {
  decodeIsModuleInstalled,
  encodeIsModuleInstalled,
  MODULE_TYPE_VALIDATOR
} from "../../internal/core/account/erc7579.ts"
import * as Kernel from "../../internal/core/account/kernel.ts"
import * as LeanSphincsCore from "../../internal/core/account/leanSphincs.ts"
import * as WebAuthn from "../../internal/core/account/webauthn.ts"
import { annotate, chainIdsOf, traced } from "../../internal/span.ts"
import { call, type Hex, type Owner, type ReadClient } from "../../internal/viem/client.ts"
import * as AccountError from "../AccountError.ts"
import { detect } from "./detect.ts"
import * as LeanSphincs from "./leanSphincs.ts"
import * as Passkeys from "./passkeys.ts"

/**
 * An owner as the owner functions take it: a key (an account or its address), a passkey (its public key) or a
 * leanSPHINCS key (its owner, or its public key with `type: "leanSphincs"`).
 */
export type OwnerRef = Hex | Owner | { readonly publicKey: Hex } | {
  readonly type: "leanSphincs"
  readonly publicKey: Hex
}

/** One owner validator of an account, with its owners and how many must sign. */
export type OwnerSet =
  | {
    readonly type: "key"
    readonly validator: Hex
    readonly owners: ReadonlyArray<Hex>
    readonly threshold: number
  }
  | {
    readonly type: "passkey"
    readonly validator: Hex
    readonly passkeys: ReadonlyArray<{
      readonly credentialId: Hex
      readonly publicKey: Hex
      readonly requireUserVerification: boolean
    }>
    readonly threshold: number
  }
  | {
    readonly type: "leanSphincs"
    readonly validator: Hex
    readonly publicKey: Hex
    readonly threshold: number
  }

/** @internal */
export type Kind =
  | { readonly type: "key"; readonly address: Hex }
  | { readonly type: "passkey"; readonly publicKey: Hex; readonly credentialId: Hex }
  | { readonly type: "leanSphincs"; readonly publicKey: Hex }

/** @internal */
export const kindOf = (owner: OwnerRef): Kind => {
  if (typeof owner === "string") return { type: "key", address: owner }
  if ("type" in owner && owner.type === "leanSphincs") return { type: "leanSphincs", publicKey: owner.publicKey }
  if ("address" in owner) return { type: "key", address: owner.address }
  return { type: "passkey", publicKey: owner.publicKey, credentialId: WebAuthn.credentialId(owner.publicKey) }
}

/** @internal */
export const same = (a: Hex, b: Hex): boolean => BigInt(a) === BigInt(b)
const zeroAddress: Hex = "0x0000000000000000000000000000000000000000"

// A view that reverts (no such function, no code) reads as `undefined`.
const read = (client: ReadClient, to: Hex, data: Hex) =>
  call(client, { to, data }).pipe(
    Effect.map((result) => (result === undefined || result === "0x" ? undefined : result)),
    Effect.orElseSucceed(() => undefined)
  )

const isInstalled = (client: ReadClient, account: Hex, validator: Hex) =>
  read(client, account, encodeIsModuleInstalled(MODULE_TYPE_VALIDATOR, validator)).pipe(
    Effect.map((result) => result !== undefined && decodeIsModuleInstalled(result))
  )

/**
 * Reads an account's owner validators and their owners: its key owner (Kernel's ECDSA validator holds one key), its
 * passkeys and its leanSPHINCS key. An undeployed account has none on chain yet.
 *
 * @internal
 */
export const getOwners = Effect.fnUntraced(function*(
  client: ReadClient,
  address: Hex
): Effect.fn.Return<ReadonlyArray<OwnerSet>, AccountError.AccountError | ChainError.ChainError> {
  yield* annotate({ chainId: chainIdsOf(client) })
  const detected = yield* detect(client, address)
  switch (detected.type) {
    case "undeployed":
      return []
    case "unsupported":
      return yield* AccountError.notSupported({
        account: { type: "unknown", address },
        implementation: detected.implementation
      })
    case "kernel":
      break
  }

  const sets: Array<OwnerSet> = []
  if (detected.eip7702) {
    // The account's own key always signs for an EIP-7702 account.
    sets.push({ type: "key", validator: address, owners: [address], threshold: 1 })
  } else {
    const { ecdsaValidator } = External.kernel[detected.version as keyof typeof External.kernel]
    const owner = (yield* isInstalled(client, address, ecdsaValidator))
      ? yield* read(client, ecdsaValidator, Kernel.encodeEcdsaOwner(address))
      : undefined
    const decoded = owner === undefined ? zeroAddress : Kernel.decodeEcdsaOwner(owner)
    if (!same(decoded, zeroAddress)) {
      sets.push({ type: "key", validator: ecdsaValidator, owners: [decoded], threshold: 1 })
    }
  }

  if (yield* isInstalled(client, address, Passkeys.validator)) {
    const passkeys = yield* read(client, Passkeys.validator, WebAuthn.encodeGetPasskeys(address))
    const installed = passkeys === undefined ? undefined : WebAuthn.decodeGetPasskeys(passkeys)
    if (installed !== undefined && installed.passkeys.length > 0) {
      sets.push({ type: "passkey", validator: Passkeys.validator, ...installed })
    }
  }

  if (yield* isInstalled(client, address, LeanSphincs.validator)) {
    const result = yield* read(client, LeanSphincs.validator, LeanSphincsCore.encodePublicKeyOf(address))
    const publicKey = result === undefined ? undefined : LeanSphincsCore.decodePublicKeyOf(result)
    if (publicKey !== undefined) {
      sets.push({ type: "leanSphincs", validator: LeanSphincs.validator, publicKey, threshold: 1 })
    }
  }
  return sets
}, traced("Namera.SmartAccount.getOwners"))
