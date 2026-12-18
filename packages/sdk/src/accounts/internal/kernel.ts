import * as External from "@namera-ai/contracts/External"
import * as Effect from "effect/Effect"

import type * as ChainError from "../../ChainError.ts"
import { encodeCalls } from "../../internal/core/account/erc7579.ts"
import * as Kernel from "../../internal/core/account/kernel.ts"
import * as LeanSphincsCore from "../../internal/core/account/leanSphincs.ts"
import { annotate, chainIdsOf, traced } from "../../internal/span.ts"
import type { AccountClient, ChainClient, Hex, Owner, PrivateKeyAccount } from "../../internal/viem/client.ts"
import { hashMessage, hashTypedData, ownerSigner } from "../../internal/viem/signing.ts"
import type * as LeanSphincsKeys from "../../keys/LeanSphincs.ts"
import * as AccountError from "../AccountError.ts"
import * as LeanSphincs from "./leanSphincs.ts"
import * as Passkeys from "./passkeys.ts"
import { sessionModules } from "./sessionModules.ts"
import { define, type NameraSmartAccount, requireChain } from "./smartAccount.ts"

// A 65-byte ECDSA signature of the right shape for gas estimation: validators recover it to a random signer without
// reverting, so the bundler can simulate validation.
const DUMMY_ECDSA_SIGNATURE =
  "0xfffffffffffffffffffffffffffffff0000000000000000000000000000000007aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa1c"

/** The Kernel versions Namera supports. */
export type Version = keyof typeof External.kernel

/** The options of `from`. */
export interface FromOptions {
  readonly client: AccountClient
  readonly owner: Owner | Passkeys.Owner | LeanSphincsKeys.Owner
  readonly version?: Version | undefined
  readonly index?: bigint | undefined
  readonly address?: Hex | undefined
  readonly sessions?: boolean | undefined
}

/** The options of `fromEip7702`. */
export interface FromEip7702Options {
  readonly client: AccountClient
  readonly owner: PrivateKeyAccount
  readonly version?: Version | undefined
  readonly sessions?: boolean | undefined
}

/**
 * The calls that install Smart Sessions on a Kernel account, as a validator for `execute` with SessionHook bound to it.
 *
 * @internal
 */
export const installSessionsCalls = (address: Hex): ReadonlyArray<{ readonly to: Hex; readonly data: Hex }> => [
  { to: address, data: Kernel.installSessionsData(sessionModules) }
]

/**
 * How the owner signs: its root validator, what it signs a user operation hash and an ERC-1271 digest with, and the
 * stub signature for gas estimation, with the verification gas a real signature needs where the stub's falls short.
 */
interface Signing {
  readonly rootValidator: Hex
  readonly stubSignature: Hex
  readonly verificationGasLimit?: ((operation: { readonly factory?: Hex | undefined }) => bigint) | undefined
  readonly signUserOperationHash: (hash: Hex) => Effect.Effect<Hex, AccountError.AccountError>
  readonly sign1271: (
    hash: Hex,
    context: { readonly client: ChainClient; readonly address: Hex; readonly domainVersion: string }
  ) => Effect.Effect<Hex, AccountError.AccountError>
}

const ecdsaSigning = (
  client: ChainClient,
  owner: Owner,
  contracts: Kernel.Contracts,
  ref: AccountError.Options["account"],
  eip7702: boolean
): Signing => {
  const signer = ownerSigner(client, owner, ref)
  return {
    rootValidator: contracts.ecdsaValidator,
    stubSignature: DUMMY_ECDSA_SIGNATURE,
    signUserOperationHash: (hash) => signer.signMessage({ raw: hash }),
    // An EIP-7702 account checks the raw EIP-712 digest against its own address, so it signs the typed data; a deployed
    // account's ECDSA validator accepts the personal-sign form of the digest.
    sign1271: (hash, { address, client, domainVersion }) =>
      eip7702
        ? signer.signTypedData({
          domain: { name: "Kernel", version: domainVersion, chainId: client.chain.id, verifyingContract: address },
          types: { Kernel: [{ name: "hash", type: "bytes32" }] },
          primaryType: "Kernel",
          message: { hash }
        })
        : signer.signMessage({
          raw: Kernel.wrappedHash({ hash, account: address, chainId: client.chain.id, version: domainVersion })
        })
  }
}

// Passkeys sign the user operation hash, or the ERC-1271 digest wrapped in Kernel's domain, which WebAuthnValidator then
// binds to the account and chain.
const passkeySigning = Effect.fnUntraced(function*(
  client: ChainClient,
  owners: Passkeys.Owners,
  ref: AccountError.Options["account"] & { readonly address: Hex }
): Effect.fn.Return<Signing & { readonly passkeys: Passkeys.Signing }, ChainError.ChainError> {
  const passkeys = yield* Passkeys.signing(client, owners, ref)
  return {
    passkeys,
    rootValidator: Passkeys.validator,
    stubSignature: passkeys.stubSignature,
    signUserOperationHash: passkeys.signUserOperationHash,
    sign1271: (hash, { address, client, domainVersion }) =>
      passkeys.sign1271(
        Kernel.wrappedHash({ hash, account: address, chainId: client.chain.id, version: domainVersion })
      )
  }
})

// A leanSPHINCS owner signs the user operation hash, or the ERC-1271 digest wrapped in Kernel's domain, which
// LeanSphincsValidator then binds to the account and chain.
const leanSphincsSigning = (owner: LeanSphincsKeys.Owner, ref: AccountError.Options["account"]): Signing => ({
  rootValidator: LeanSphincs.validator,
  stubSignature: LeanSphincsCore.stubSignature,
  verificationGasLimit: LeanSphincs.verificationGasLimit,
  signUserOperationHash: (hash) => LeanSphincs.sign(owner, hash, ref),
  sign1271: (hash, { address, client, domainVersion }) =>
    LeanSphincs.sign1271(
      owner,
      Kernel.wrappedHash({ hash, account: address, chainId: client.chain.id, version: domainVersion }),
      { client, address }
    )
})

const build = Effect.fnUntraced(function*(options: {
  readonly client: AccountClient
  readonly signing: (
    client: ChainClient,
    ref: AccountError.Options["account"] & { readonly address: Hex }
  ) => Effect.Effect<Signing & { readonly passkeys?: Passkeys.Signing }, ChainError.ChainError>
  readonly version: Version
  readonly address: Hex
  readonly eip7702: boolean
  /** Whether the owner's validator is the root, or one installed next to it (a second owner validator). */
  readonly root: boolean
  readonly factory?: { readonly address: Hex; readonly data: Hex } | undefined
  readonly authorization?: { readonly account: PrivateKeyAccount; readonly address: Hex } | undefined
  readonly firstCalls?: ReadonlyArray<{ readonly to: Hex; readonly data: Hex }> | undefined
}) {
  const ref = { type: "kernel", address: options.address } as const
  const client = yield* requireChain(options.client, ref)
  const signing = yield* options.signing(client, ref)
  // Kernel's EIP-712 domain names its version with the leading `0.` (`"0.3.3"`).
  const domainVersion = `0.${options.version}`
  const sign1271 = (hash: Hex) =>
    signing.sign1271(hash, { client, address: options.address, domainVersion }).pipe(
      Effect.map((signature) => Kernel.ownerSignature(signing.rootValidator, signature, options.eip7702))
    )

  const account = yield* define({
    metadata: { type: "kernel", version: options.version, entryPoint: "0.7", eip7702: options.eip7702 },
    client,
    address: options.address,
    factory: options.factory,
    authorization: options.authorization,
    firstCalls: options.firstCalls,
    nonceKey: options.root
      ? Kernel.ownerNonceKey(signing.rootValidator)
      : Kernel.validatorNonceKey(signing.rootValidator),
    stubSignature: signing.stubSignature,
    verificationGasLimit: signing.verificationGasLimit,
    encodeCalls,
    signUserOperationHash: signing.signUserOperationHash,
    signMessage: (message) => sign1271(hashMessage(message)),
    signTypedData: (typedData) => sign1271(hashTypedData(typedData))
  })
  return signing.passkeys === undefined ? account : Passkeys.register(account, signing.passkeys)
})

/**
 * Builds a Kernel account whose owner's validator is the root, or (`root` false) an existing account whose owner's
 * validator was installed next to the root (`SmartAccount.addOwnerValidator`), which signs on its own nonce lane.
 *
 * @internal
 */
export const fromValidator = Effect.fnUntraced(function*(
  options: FromOptions,
  root: boolean
): Effect.fn.Return<NameraSmartAccount<"kernel">, AccountError.AccountError | ChainError.ChainError> {
  const version = options.version ?? "3.3"
  const contracts = External.kernel[version]
  const leanSphincs = LeanSphincs.isOwner(options.owner)
    ? yield* LeanSphincs.fromOwner(options.owner, { type: "kernel" })
    : undefined
  const passkeys = leanSphincs === undefined && Passkeys.isOwner(options.owner)
    ? yield* Passkeys.fromOwner(options.owner, { type: "kernel" })
    : undefined
  const owner = options.owner as Owner
  const rootValidator = leanSphincs !== undefined
    ? { validator: LeanSphincs.validator, data: leanSphincs.publicKey }
    : passkeys !== undefined
    ? { validator: Passkeys.validator, data: Passkeys.installData(passkeys) }
    : { validator: contracts.ecdsaValidator, data: owner.address }
  const initData = Kernel.initData({
    rootValidator: rootValidator.validator,
    validatorData: rootValidator.data,
    sessions: options.sessions === false ? undefined : sessionModules
  })
  const { address, factory, factoryData } = Kernel.deployment({
    contracts,
    initData,
    index: options.index ?? BigInt("0")
  })
  return yield* build({
    client: options.client,
    signing: (client, ref) =>
      leanSphincs !== undefined
        ? Effect.succeed(leanSphincsSigning(leanSphincs, ref))
        : passkeys === undefined
        ? Effect.succeed(ecdsaSigning(client, owner, contracts, ref, false))
        : passkeySigning(client, passkeys, ref),
    version,
    address: options.address ?? address,
    eip7702: false,
    root,
    factory: { address: factory, data: factoryData }
  })
})

/** @internal */
export const from = (
  options: FromOptions
): Effect.Effect<NameraSmartAccount<"kernel">, AccountError.AccountError | ChainError.ChainError> =>
  Effect.andThen(annotate({ chainId: chainIdsOf(options.client), accountType: "kernel" }), fromValidator(options, true))
    .pipe(traced("Namera.KernelAccount.from"))

const buildEip7702 = (
  options: FromEip7702Options
): Effect.Effect<NameraSmartAccount<"kernel">, AccountError.AccountError | ChainError.ChainError> => {
  const version = options.version ?? "3.3"
  const contracts = External.kernel[version]
  const owner = options.owner as Owner | Passkeys.Owner | LeanSphincsKeys.Owner
  if (LeanSphincs.isOwner(owner) || Passkeys.isOwner(owner)) {
    return Effect.fail(
      AccountError.invalidOptions({
        account: { type: "kernel" },
        detail: `an EIP-7702 account's owner is its own local key, not ${
          LeanSphincs.isOwner(owner) ? "a leanSPHINCS key" : "a passkey"
        }`
      })
    )
  }
  return build({
    client: options.client,
    signing: (client, ref) => Effect.succeed(ecdsaSigning(client, options.owner, contracts, ref, true)),
    version,
    address: options.owner.address,
    eip7702: true,
    root: true,
    authorization: { account: options.owner, address: contracts.implementation },
    firstCalls: options.sessions === false ? undefined : installSessionsCalls(options.owner.address)
  })
}

/** @internal */
export const fromEip7702 = (
  options: FromEip7702Options
): Effect.Effect<NameraSmartAccount<"kernel">, AccountError.AccountError | ChainError.ChainError> =>
  Effect.andThen(annotate({ chainId: chainIdsOf(options.client), accountType: "kernel" }), buildEip7702(options))
    .pipe(traced("Namera.KernelAccount.fromEip7702"))
