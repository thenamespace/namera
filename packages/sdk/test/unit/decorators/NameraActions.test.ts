import { assert, describe, it } from "@effect/vitest"
import { Grant, KernelAccount, Policy, Session, SessionKey, SmartAccount } from "@namera-ai/sdk"
import { nameraActions } from "@namera-ai/sdk/decorators"
import { createPublicClient, http, zeroAddress } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts"
import { foundry } from "viem/chains"

import { contracts } from "@namera-ai/sdk/internal/session/contracts"

// The decorator forwards to the standalone functions: the same values on success and the same errors on failure. The
// node can't be reached, so reads that need it fail the same way.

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

/** Resolves with the first status or error a watch reports, then stops it. */
const firstReport = (
  watch: (callbacks: Pick<Grant.watchStatus.Options, "onChange" | "onError">) => Grant.watchStatus.Watcher
) =>
  new Promise<unknown>((resolve) => {
    const report = (value: unknown) => {
      watcher.off()
      resolve(value)
    }
    const watcher = watch({ onChange: (status) => report({ status }), onError: (error) => report(identity(error)) })
  })

describe("nameraActions", () => {
  it("reads grants as the standalone functions do", async () => {
    const account = await newAccount()
    const decorated = client.extend(nameraActions())
    const { address } = account
    const grant = grantOf(address)
    const calls = [{ to: recipient, value: 1n, data: "0x" as const }]

    const pairs: ReadonlyArray<readonly [Promise<unknown>, Promise<unknown>]> = [
      [decorated.namera.grant.create({ account, session }), Grant.create({ account, session })],
      [decorated.namera.grant.prepare({ account, session }), Grant.prepare({ account, session })],
      [decorated.namera.grant.verify(grant), Grant.verify(client, grant)],
      [decorated.namera.grant.getStatus({ grant }), Grant.getStatus(client, { grant })],
      [decorated.namera.grant.isEnabled({ grant }), Grant.isEnabled(client, { grant })],
      [decorated.namera.grant.getRemainingLimit({ grant }), Grant.getRemainingLimit(client, { grant })],
      [decorated.namera.grant.getUsage({ grant }), Grant.getUsage(client, { grant })],
      [
        decorated.namera.grant.list({ account: address, grants: [grant] }),
        Grant.list(client, { account: address, grants: [grant] })
      ],
      [decorated.namera.grant.check({ grant, calls }), Grant.check(client, { grant, calls })],
      [
        decorated.namera.grant.toAccount({ grant, signer: sessionKey }).then(({ address }) => address),
        Grant.toAccount(client, { grant, signer: sessionKey }).then(({ address }) => address)
      ]
    ]
    for (const [viaDecorator, standalone] of pairs) {
      assert.deepStrictEqual(await outcome(viaDecorator), await outcome(standalone))
    }
    assert.deepStrictEqual(
      await firstReport((callbacks) =>
        decorated.namera.grant.watchStatus({ grant, ...callbacks, pollingInterval: 50 })
      ),
      await firstReport((callbacks) => Grant.watchStatus(client, { grant, ...callbacks, pollingInterval: 50 }))
    )
  })

  it("reads accounts as the standalone functions do", async () => {
    const { address } = await newAccount()
    const decorated = client.extend(nameraActions())

    const pairs: ReadonlyArray<readonly [Promise<unknown>, Promise<unknown>]> = [
      [decorated.namera.account.detect({ address }), SmartAccount.detect(client, { address })],
      [
        decorated.namera.account.isSessionsInstalled({ address }),
        SmartAccount.isSessionsInstalled(client, { address })
      ],
      [decorated.namera.account.getOwners({ address }), SmartAccount.getOwners(client, { address })]
    ]
    for (const [viaDecorator, standalone] of pairs) {
      assert.deepStrictEqual(await outcome(viaDecorator), await outcome(standalone))
    }
  })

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
