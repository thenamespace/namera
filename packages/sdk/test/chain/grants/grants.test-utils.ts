import { assert } from "@effect/vitest"
import {
  Grant,
  type KernelAccount,
  type Policy,
  PolicyViolationError,
  Session,
  SessionKey
} from "@namera-ai/sdk/effect"
import { Effect } from "effect"
import { encodeFunctionData, type Hex, parseAbi } from "viem"
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts"

import { type ChainName, chainOf, deployedAccount } from "../chain.test-utils.ts"

/**
 * A session's default end: past the devnet's chain time (which starts at 2026-01-01) and past the wall clock, which
 * `Grant.create` checks.
 */
export const validUntil = 2_000_000_000

export const newAddress = (): Hex => privateKeyToAccount(generatePrivateKey()).address

const erc20 = parseAbi(["function transfer(address to, uint256 amount)"])

export const transfer = (token: Hex, to: Hex, amount: bigint) => ({
  to: token,
  data: encodeFunctionData({ abi: erc20, functionName: "transfer", args: [to, amount] })
})

export interface SessionOptions {
  readonly signer?: SessionKey.SessionKey | undefined
  readonly validUntil?: number | undefined
  readonly sponsored?: boolean | undefined
}

/** A session with `policies` for a fresh ECDSA session key, unless `signer` says otherwise. */
export const sessionWith = Effect.fnUntraced(function*(
  policies: ReadonlyArray<Policy.Policy>,
  options: SessionOptions = {}
) {
  const sessionKey = privateKeyToAccount(generatePrivateKey())
  const session = yield* Session.from({
    signer: options.signer ?? (yield* SessionKey.ecdsa(sessionKey.address)),
    validUntil: options.validUntil ?? validUntil,
    sponsored: options.sponsored,
    policies: [...policies]
  })
  return { session, sessionKey }
})

/** A grant of a session with `policies` on `account`, a new deployed account by default. */
export const grantFor = Effect.fnUntraced(function*(
  policies: ReadonlyArray<Policy.Policy>,
  options: SessionOptions & {
    readonly account?: KernelAccount.KernelAccount | undefined
    readonly deploy?: boolean | undefined
  } = {}
) {
  const { session, sessionKey } = yield* sessionWith(policies, options)
  const account = options.account ?? (yield* deployedAccount(options.deploy === false ? { deploy: false } : {}))
  const grant = yield* Grant.create({ account, session })
  return { account, grant, session, sessionKey }
})

export const addressOf = (grant: Grant.Grant) => grant.account.split(":")[2] as Hex

/** Whether Smart Sessions has the grant's session enabled on its account. */
export const isEnabled = Effect.fnUntraced(function*(grant: Grant.Grant, options: { readonly on?: ChainName } = {}) {
  const { client } = yield* chainOf(options.on)
  return yield* Effect.promise(() =>
    client.readContract({
      address: grant.chains[0]!.contracts.smartSession,
      abi: parseAbi(["function isPermissionEnabled(bytes32, address) view returns (bool)"]),
      functionName: "isPermissionEnabled",
      args: [grant.id, addressOf(grant)]
    })
  )
})

/** Runs a Promise that may reject, failing with what it rejected with. */
export const attempt = <A>(evaluate: () => PromiseLike<A>) =>
  Effect.tryPromise({ try: evaluate, catch: (cause) => cause })

/** The reason of the `PolicyViolationError` that `effect` fails with. */
export const violationOf = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.map(Effect.flip(effect), (error) => {
    assert.isTrue(PolicyViolationError.isPolicyViolationError(error), String(error))
    return (error as PolicyViolationError.PolicyViolationError).reason
  })
