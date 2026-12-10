import * as AbiFunction from "ox/AbiFunction"
import type * as Hex from "ox/Hex"
import * as TypedData from "ox/TypedData"

import { SIGNATURE_LENGTH } from "../leanSphincs/hash.ts"

// The encodings of Namera's `LeanSphincsValidator` (contracts/src/validators/LeanSphincsValidator.sol): an account
// installs it with the owner's 36-byte public key, a user operation's signature is the owner's signature of the user
// operation hash, and an ERC-1271 signature signs the hash bound to the account and chain. The owner signs each
// 32-byte hash as the message `hash ‖ 0x00000000`.

/**
 * A signature's length: 5,646 bytes.
 *
 * @internal
 */
export const signatureLength = SIGNATURE_LENGTH

/**
 * A stub of a real signature's length for gas estimation. Its bytes are non-zero, as nearly all of a real signature's
 * are, so calldata gas is not underestimated.
 *
 * @internal
 */
export const stubSignature: Hex.Hex = `0x${"ff".repeat(SIGNATURE_LENGTH)}`

/**
 * What the owner signs for an outside caller: `hash` bound to the account and chain, the validator's EIP-712
 * `ReplaySafeHash(address account,bytes32 hash)` under the domain `("LeanSphincsValidator", "1")`.
 *
 * @internal
 */
export const replaySafeHash = (options: {
  readonly validator: Hex.Hex
  readonly chainId: number
  readonly account: Hex.Hex
  readonly hash: Hex.Hex
}): Hex.Hex =>
  TypedData.getSignPayload({
    domain: {
      name: "LeanSphincsValidator",
      version: "1",
      chainId: options.chainId,
      verifyingContract: options.validator
    },
    types: { ReplaySafeHash: [{ name: "account", type: "address" }, { name: "hash", type: "bytes32" }] },
    primaryType: "ReplaySafeHash",
    message: { account: options.account, hash: options.hash }
  })

const setPublicKeyFunction = AbiFunction.from("function setPublicKey(bytes publicKey)")
const publicKeyOfFunction = AbiFunction.from("function publicKeyOf(address account) view returns (bytes)")

/**
 * The account's call that replaces its owner's public key.
 *
 * @internal
 */
export const encodeSetPublicKey = (publicKey: Hex.Hex): Hex.Hex =>
  AbiFunction.encodeData(setPublicKeyFunction, [publicKey])

/** @internal */
export const encodePublicKeyOf = (account: Hex.Hex): Hex.Hex => AbiFunction.encodeData(publicKeyOfFunction, [account])

/**
 * The public key `publicKeyOf` returned, or `undefined` for none (no bytes).
 *
 * @internal
 */
export const decodePublicKeyOf = (result: Hex.Hex): Hex.Hex | undefined => {
  const publicKey = AbiFunction.decodeResult(publicKeyOfFunction, result)
  return publicKey === "0x" ? undefined : publicKey
}
