import { assert, describe, it } from "@effect/vitest"
import { Grant, KernelAccount, Policy, Session, SessionKey, SmartAccount } from "@namera-ai/sdk"
import { nameraActions } from "@namera-ai/sdk/decorators"
import { createPublicClient, http, zeroAddress } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts"
import { foundry } from "viem/chains"

import { contracts } from "@namera-ai/sdk/internal/session/contracts"

// The decorator fails as the standalone functions do; test/chain/decorators compares their values on a chain.

const unreachable = "http://127.0.0.1:1"
const client = createPublicClient({ chain: foundry, transport: http(unreachable, { retryCount: 0 }) })
const recipient = privateKeyToAccount(generatePrivateKey()).address
const sessionKey = privateKeyToAccount(generatePrivateKey())
const session = Session.from({
  signer: SessionKey.ecdsa(sessionKey.address),
  validUntil: 2_000_000_000,
  salt: `0x${"33".repeat(32)}`,
  policies: [
    Policy.nativeTransfer({ to: [recipient], value: { lte: 1000n } }),
    Policy.gas({ maxCost: 10n ** 18n, period: "lifetime" })
  ]
})
const newAccount = () => KernelAccount.from({ client, owner: privateKeyToAccount(generatePrivateKey()) })
// A grant on the client's chain with a stand-in signature: Grant.create reads the account's nonce.
const grantOf = (address: `0x${string}`) =>
  Grant.from({
    account: `eip155:${foundry.id}:${address}`,
    accountType: { type: "kernel", version: "3.3" },
    session,
    chains: [{ chain: `eip155:${foundry.id}`, contracts, nonce: 0n, sessionDigest: `0x${"22".repeat(32)}` }],
    typedData: {
      domain: { name: "SmartSession", version: "1" },
      types: {} as never,
      primaryType: "MultiChainSession",
      message: { sessionsAndChainIds: [] }
    },
    signature: "0x12"
  })

const identity = (error: unknown) => {
  const { _tag, message, reason } = error as { _tag?: string; message?: string; reason?: { _tag?: string } }
  return { _tag, reason: reason?._tag, message }
}

/** The value a call resolves with, or what makes its failure the same to a caller. */
const outcome = (promise: Promise<unknown>) =>
  promise.then((value) => ({ value }), (error: unknown) => ({ failure: identity(error) }))

describe("nameraActions", () => {
  it("fails as the standalone functions do", async () => {
    // A bundler client without an account: every owner operation refuses it before sending.
    const bundler = createBundlerClient({ client, transport: http(unreachable, { retryCount: 0 }) })
    const decorated = bundler.extend(nameraActions())
    const grant = grantOf((await newAccount()).address)
    const owner = { owner: zeroAddress } as const

    const pairs: ReadonlyArray<readonly [Promise<unknown>, Promise<unknown>]> = [
      [decorated.namera.grant.install({ session }), Grant.install(bundler, { session })],
      [decorated.namera.grant.installSync({ session }), Grant.installSync(bundler, { session })],
      [decorated.namera.grant.revoke({ grant }), Grant.revoke(bundler, { grant })],
      [decorated.namera.grant.revokeSync({ grant }), Grant.revokeSync(bundler, { grant })],
      [decorated.namera.grant.update({ grant }), Grant.update(bundler, { grant })],
      [decorated.namera.grant.updateSync({ grant }), Grant.updateSync(bundler, { grant })],
      [decorated.namera.account.installSessions(), SmartAccount.installSessions(bundler)],
      [decorated.namera.account.installSessionsSync(), SmartAccount.installSessionsSync(bundler)],
      [decorated.namera.account.addOwner(owner), SmartAccount.addOwner(bundler, owner)],
      [decorated.namera.account.addOwnerSync(owner), SmartAccount.addOwnerSync(bundler, owner)],
      [decorated.namera.account.removeOwner(owner), SmartAccount.removeOwner(bundler, owner)],
      [decorated.namera.account.removeOwnerSync(owner), SmartAccount.removeOwnerSync(bundler, owner)],
      [decorated.namera.account.setThreshold({ threshold: 1 }), SmartAccount.setThreshold(bundler, { threshold: 1 })],
      [
        decorated.namera.account.setThresholdSync({ threshold: 1 }),
        SmartAccount.setThresholdSync(bundler, { threshold: 1 })
      ],
      [
        decorated.namera.account.replaceOwner({ owner: zeroAddress, with: recipient }),
        SmartAccount.replaceOwner(bundler, { owner: zeroAddress, with: recipient })
      ],
      [
        decorated.namera.account.replaceOwnerSync({ owner: zeroAddress, with: recipient }),
        SmartAccount.replaceOwnerSync(bundler, { owner: zeroAddress, with: recipient })
      ],
      [
        decorated.namera.account.addOwnerValidator({ owner: recipient }),
        SmartAccount.addOwnerValidator(bundler, { owner: recipient })
      ],
      [
        decorated.namera.account.addOwnerValidatorSync({ owner: recipient }),
        SmartAccount.addOwnerValidatorSync(bundler, { owner: recipient })
      ]
    ]

    for (const [viaDecorator, standalone] of pairs) {
      const viaOutcome = await outcome(viaDecorator)
      assert.property(viaOutcome, "failure")
      assert.deepStrictEqual(viaOutcome, await outcome(standalone))
    }
  })
})
