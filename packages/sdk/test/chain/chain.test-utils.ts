import { BundlerError, type LeanSphincs, NameraError } from "@namera-ai/sdk"
import { KernelAccount, Policy } from "@namera-ai/sdk/effect"
import { Devnet } from "devnet/effect"
import { Effect } from "effect"
import { type Hex, parseEther } from "viem"
import type { SmartAccount, WebAuthnAccount } from "viem/account-abstraction"
import { generatePrivateKey, type PrivateKeyAccount, privateKeyToAccount } from "viem/accounts"

import Namera from "./devnet.ts"

export type ChainName = "first" | "second"

export const chainOf = (on: ChainName = "first") =>
  on === "second" ? Devnet.chain(Namera, "second") : Devnet.chain(Namera, "first")

export const newOwner = (): PrivateKeyAccount => privateKeyToAccount(generatePrivateKey())

/** Every session needs a gas limit (`Session.validate`). */
export const gasLimit = Policy.gas({ maxCost: 10n ** 18n, period: "lifetime" })

export interface Call {
  readonly to: Hex
  readonly value?: bigint | undefined
  readonly data?: Hex | undefined
}

export const fund = Effect.fnUntraced(function*(address: Hex, options: { readonly on?: ChainName } = {}) {
  const chain = yield* chainOf(options.on)
  yield* chain.setBalance({ address, value: parseEther("1") })
})

/** viem's bundler client for `account`; waiting for a receipt bundles first. */
export const bundlerClient = Effect.fnUntraced(function*(
  account: SmartAccount,
  options: { readonly on?: ChainName } = {}
) {
  const chain = yield* chainOf(options.on)
  return chain.aa.bundler!.client({ account, bundleOnReceipt: true })
})

/** Sends `calls` from `account` and waits for the receipt, failing with what viem or the account threw. */
export const send = Effect.fnUntraced(function*(
  account: SmartAccount,
  calls: ReadonlyArray<Call>,
  options: { readonly on?: ChainName } = {}
) {
  const client = yield* bundlerClient(account, options)
  return yield* Effect.tryPromise({
    try: async () =>
      client.waitForUserOperationReceipt({ hash: await client.sendUserOperation({ calls: [...calls] }) }),
    catch: (cause) => cause
  })
})

/** A funded Kernel account with Smart Sessions, deployed by its factory unless `deploy` is false. */
export const deployedAccount = Effect.fnUntraced(function*(
  options: {
    readonly owner?: PrivateKeyAccount | WebAuthnAccount | LeanSphincs.Owner
    readonly on?: ChainName
    readonly deploy?: boolean
  } = {}
) {
  const chain = yield* chainOf(options.on)
  const account = yield* KernelAccount.from({ client: chain.client, owner: options.owner ?? newOwner() })
  yield* fund(account.address, options)
  if (options.deploy !== false) yield* chain.aa.deploy(account)
  return account
})

/**
 * The owner's address delegated to Kernel 3.3 through EIP-7702, funded, after its first operation (`calls`), which
 * carries the authorization and installs Smart Sessions.
 */
export const delegatedAccount = Effect.fnUntraced(function*(
  options: { readonly owner?: PrivateKeyAccount; readonly calls?: ReadonlyArray<Call> } = {}
) {
  const chain = yield* chainOf()
  const account = yield* KernelAccount.fromEip7702({ client: chain.client, owner: options.owner ?? newOwner() })
  yield* fund(account.address)
  const { receipt } = yield* chain.aa.sendUserOperation({ account, calls: options.calls ?? [] })
  return { account, receipt }
})

/** The reason tag of the error `effect` fails with. */
export const reasonOf = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.map(Effect.flip(effect), (error) => (error as { readonly reason: { readonly _tag: string } }).reason._tag)

/** The message of the error `effect` fails with, such as a bundler's refusal. */
export const refusal = <A, E, R>(effect: Effect.Effect<A, E, R>) => Effect.map(Effect.flip(effect), String)

/** The EntryPoint code of the bundler's refusal of `effect`, as the SDK decodes it, whatever the bundler's wording. */
export const aaOf = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.map(Effect.flip(effect), (cause) => {
    const error = NameraError.decode(cause)
    return BundlerError.isBundlerError(error) && error.reason._tag === "Rejected" ? error.reason.aa : undefined
  })
