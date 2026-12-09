import * as Effect from "effect/Effect"
import * as Result from "effect/Result"
import * as Address from "ox/Address"
import type * as Hex from "ox/Hex"

import type * as AccountError from "../../accounts/AccountError.ts"
import type * as ChainError from "../../ChainError.ts"
import * as GrantError from "../../GrantError.ts"
import * as SessionError from "../../SessionError.ts"
import type { Call } from "../core/account/erc7579.ts"
import { encodeEnableSessions } from "../core/grant/enable.ts"
import * as core from "../core/grant/grant.ts"
import {
  decodeGetPermissionIDs,
  encodeGetPermissionIDs,
  encodeRemoveSession,
  encodeRevokeEnableSignature
} from "../core/grant/lifecycle.ts"
import { sessionDigest } from "../core/grant/typedData.ts"
import { compile, permissionId } from "../core/session/compile.ts"
import { describe } from "../core/session/describe.ts"
import { make, type Session } from "../core/session/session.ts"
import type { EcdsaSessionKey, PasskeySessionKey } from "../core/sessionKey.ts"
import { contracts } from "../session/contracts.ts"
import { annotate, chainIdsOf, ofGrant, traced } from "../span.ts"
import { call } from "../viem/client.ts"
import type { BundlerClient, TransactionReceipt } from "../viem/smartAccount.ts"
import { bundlerAccount, readNonce, requireValid } from "./grant.ts"
import { ownerOf, send, settle } from "./lifecycle.ts"
import { chainOf } from "./status.ts"

// Renewing a grant (a new session key for the same policies, the old session removed in the same operation) and
// revoking every session of an account at once.

/** What a renewal changes: the session key, and the window where given. @internal */
export interface Renewal {
  readonly signer: EcdsaSessionKey | PasskeySessionKey
  readonly validAfter?: number | undefined
  readonly validUntil?: number | "never" | undefined
  /** Accept limits without a usage key starting from zero in the new session. */
  readonly resetUsage?: boolean | undefined
}

const limitTypes: ReadonlyArray<string> = ["spend", "value", "rateLimit", "gas"]

/**
 * The renewed session: the grant's policies under a new session key and salt (so a new permission id), with the
 * window changed where given. Refused when a limit has no usage key, whose usage would stay with the old session,
 * unless `resetUsage`.
 *
 * @internal
 */
export const renewedSession = (
  grant: core.Grant,
  options: Renewal
): Result.Result<Session, GrantError.GrantError | SessionError.SessionError> => {
  const { session } = grant
  if (options.resetUsage !== true) {
    const unshared = session.policies.findIndex((policy) =>
      limitTypes.includes(policy.type) && (policy as { readonly usageKey?: unknown }).usageKey === undefined
    )
    if (unshared !== -1) return Result.fail(GrantError.make(new GrantError.UsageNotShared({ index: unshared })))
  }
  const result = make({
    signer: options.signer,
    policies: session.policies,
    validAfter: options.validAfter ?? session.validAfter,
    validUntil: options.validUntil ?? session.validUntil,
    sponsored: session.sponsored,
    unsafe: session.unsafe,
    label: session.label
  })
  return "problems" in result
    ? Result.fail(SessionError.invalidSession(result.problems))
    : Result.succeed(result.session)
}

const swapCalls = (grant: core.Grant, session: Session): ReadonlyArray<Call> => {
  const { contracts: deployed } = grant.chains[0]!
  return [
    { to: deployed.smartSession, data: encodeRemoveSession(grant.id) },
    { to: deployed.smartSession, data: encodeEnableSessions([compile(session, deployed)]) }
  ]
}

/**
 * The owner's calls that renew the grant, to batch yourself: remove its session, enable the renewed one.
 *
 * @internal
 */
export const renewCalls = (
  grant: core.Grant,
  options: Renewal
): Result.Result<
  { readonly calls: ReadonlyArray<Call>; readonly session: Session },
  GrantError.GrantError | SessionError.SessionError
> => Result.map(renewedSession(grant, options), (session) => ({ calls: swapCalls(grant, session), session }))

/**
 * Renews the grant on each client's chain in one owner operation: removes its session and enables the renewed one,
 * installed (no enable signature). Limits with a usage key keep counting where the old session left off.
 *
 * @internal
 */
export const renew = Effect.fnUntraced(function*(
  clients: ReadonlyArray<BundlerClient>,
  options: Renewal & { readonly grant: core.Grant }
): Effect.fn.Return<
  { readonly hashes: ReadonlyArray<Hex.Hex>; readonly grant: core.Grant },
  AccountError.AccountError | ChainError.ChainError | GrantError.GrantError | SessionError.SessionError
> {
  yield* annotate({ chainId: chainIdsOf(clients), ...ofGrant(options.grant) })
  const { grant } = options
  const session = yield* Effect.fromResult(renewedSession(grant, options))
  yield* requireValid(session, core.accountAddress(grant), clients.map((client) => client.chain?.id))

  const hashes: Array<Hex.Hex> = []
  const chains: Array<core.GrantChain> = []
  let id: Hex.Hex | undefined
  for (const client of clients) {
    const account = yield* ownerOf(client, grant)
    const chain = yield* chainOf(client, grant)
    const compiled = compile(session, chain.contracts)
    id = permissionId(session, chain.contracts)
    const nonce = yield* readNonce(account.client, id, account.address)
    hashes.push(yield* send(client, account, swapCalls(grant, session)))
    // Enabling the renewed session spent its enable nonce once.
    const after = nonce + BigInt(1)
    chains.push({
      chain: chain.chain,
      contracts: chain.contracts,
      nonce: after,
      sessionDigest: sessionDigest({
        chainId: core.chainId(chain.chain),
        account: account.address,
        compiled,
        smartSession: chain.contracts.smartSession,
        nonce: after
      }),
      signature: "0x"
    })
  }
  return { hashes, grant: { ...grant, id: id ?? grant.id, session, chains, summary: describe(session) } }
}, traced("Namera.Grant.renew"))

/**
 * Renews the grant and waits: the receipts and the renewed grant.
 *
 * @internal
 */
export const renewSync = Effect.fnUntraced(function*(
  clients: ReadonlyArray<BundlerClient>,
  options: Renewal & { readonly grant: core.Grant }
): Effect.fn.Return<
  { readonly receipts: ReadonlyArray<TransactionReceipt>; readonly grant: core.Grant },
  AccountError.AccountError | ChainError.ChainError | GrantError.GrantError | SessionError.SessionError
> {
  yield* annotate({ chainId: chainIdsOf(clients), ...ofGrant(options.grant) })
  const { grant, hashes } = yield* renew(clients, options)
  const receipts = yield* Effect.forEach(hashes, (hash, index) => settle(clients[index]!, hash))
  return { receipts, grant }
}, traced("Namera.Grant.renewSync"))

/**
 * Revokes every session of the bundler client's account on its chain, in one owner operation: removes each session
 * Smart Sessions has enabled for it, whether or not a grant is at hand, and revokes the enable signature of each of
 * `grants` that is unused there (an enable signature can't be listed on chain). `undefined` where there was nothing
 * to revoke.
 *
 * @internal
 */
export const revokeAll = Effect.fnUntraced(function*(
  clients: ReadonlyArray<BundlerClient>,
  options: { readonly grants?: ReadonlyArray<core.Grant> | undefined }
): Effect.fn.Return<ReadonlyArray<Hex.Hex | undefined>, AccountError.AccountError | ChainError.ChainError> {
  yield* annotate({ chainId: chainIdsOf(clients) })
  const hashes: Array<Hex.Hex | undefined> = []
  for (const client of clients) {
    const account = yield* bundlerAccount(client)
    const reader = account.client
    const to = contracts.smartSession
    const enabled = yield* call(reader, { to, data: encodeGetPermissionIDs(account.address) }).pipe(
      Effect.map((result) => (result === undefined || result === "0x" ? [] : decodeGetPermissionIDs(result)))
    )
    const calls: Array<Call> = enabled.map((id) => ({ to, data: encodeRemoveSession(id) }))

    const chainId = reader.chain?.id
    for (const grant of options.grants ?? []) {
      if (!Address.isEqual(core.accountAddress(grant), account.address)) continue
      if (enabled.some((id) => id.toLowerCase() === grant.id.toLowerCase())) continue
      const chain = grant.chains.find((entry) => core.chainId(entry.chain) === chainId)
      if (chain === undefined || chain.signature === "0x") continue
      if ((yield* readNonce(reader, grant.id, account.address)) !== chain.nonce) continue
      calls.push({ to, data: encodeRevokeEnableSignature(grant.id) })
    }
    hashes.push(calls.length === 0 ? undefined : yield* send(client, account, calls))
  }
  return hashes
}, traced("Namera.Grant.revokeAll"))

/**
 * Revokes every session and waits: each chain's receipt, `undefined` where nothing was sent.
 *
 * @internal
 */
export const revokeAllSync = Effect.fnUntraced(function*(
  clients: ReadonlyArray<BundlerClient>,
  options: { readonly grants?: ReadonlyArray<core.Grant> | undefined }
): Effect.fn.Return<ReadonlyArray<TransactionReceipt | undefined>, AccountError.AccountError | ChainError.ChainError> {
  yield* annotate({ chainId: chainIdsOf(clients) })
  const hashes = yield* revokeAll(clients, options)
  return yield* Effect.forEach(
    hashes,
    (hash, index) => hash === undefined ? Effect.succeed(undefined) : settle(clients[index]!, hash)
  )
}, traced("Namera.Grant.revokeAllSync"))
