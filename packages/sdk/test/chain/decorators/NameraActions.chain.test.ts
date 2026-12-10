import { assert } from "@effect/vitest"
import { Grant, Policy, Session, SessionKey, SmartAccount } from "@namera-ai/sdk"
import { nameraActions } from "@namera-ai/sdk/decorators"
import { Devnet } from "devnet/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { createPublicClient, http } from "viem"
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts"

import { deployedAccount } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"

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

/** A plain viem client on the chain, which the decorator extends. */
const plainClient = Effect.gen(function*() {
  const chain = yield* Devnet.chain(Namera, "first")
  return createPublicClient({ chain: chain.chain, transport: http(chain.rpcUrl) })
})

/** Resolves with the first status a watch reports, then stops it. */
const firstStatus = (watch: (onChange: (status: Grant.getStatus.Status) => void) => Grant.watchStatus.Watcher) =>
  new Promise<Grant.getStatus.Status>((resolve) => {
    const watcher = watch((status) => {
      watcher.off()
      resolve(status)
    })
  })

DevnetTest.layer(Namera)("nameraActions", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("reads grants as the standalone functions do", () =>
      Effect.gen(function*() {
        const client = yield* plainClient
        const account = yield* deployedAccount()
        const decorated = client.extend(nameraActions())
        const calls = [{ to: recipient, value: 1n, data: "0x" as const }]

        yield* Effect.promise(async () => {
          const grant = await decorated.namera.grant.create({ account, session })
          assert.deepStrictEqual(grant, await Grant.create({ account, session }))
          assert.deepStrictEqual(
            await decorated.namera.grant.prepare({ account, session }),
            await Grant.prepare({ account, session })
          )
          assert.isUndefined(await decorated.namera.grant.verify(grant))
          assert.deepStrictEqual(
            await decorated.namera.grant.getStatus({ grant }),
            await Grant.getStatus(client, { grant })
          )
          assert.strictEqual(
            await decorated.namera.grant.isEnabled({ grant }),
            await Grant.isEnabled(client, { grant })
          )
          assert.deepStrictEqual(
            await decorated.namera.grant.getRemainingLimit({ grant }),
            await Grant.getRemainingLimit(client, { grant })
          )
          assert.deepStrictEqual(
            await decorated.namera.grant.getUsage({ grant }),
            await Grant.getUsage(client, { grant })
          )
          assert.deepStrictEqual(
            await decorated.namera.grant.list({ account: account.address, grants: [grant] }),
            await Grant.list(client, { account: account.address, grants: [grant] })
          )
          assert.deepStrictEqual(
            await decorated.namera.grant.check({ grant, calls }),
            await Grant.check(client, { grant, calls })
          )
          assert.strictEqual(
            (await decorated.namera.grant.toAccount({ grant, signer: sessionKey })).address,
            (await Grant.toAccount(client, { grant, signer: sessionKey })).address
          )
          assert.deepStrictEqual(
            await firstStatus((onChange) =>
              decorated.namera.grant.watchStatus({ grant, onChange, pollingInterval: 50 })
            ),
            await firstStatus((onChange) => Grant.watchStatus(client, { grant, onChange, pollingInterval: 50 }))
          )
        })
      }))

    it.effect("reads accounts as the standalone functions do", () =>
      Effect.gen(function*() {
        const client = yield* plainClient
        const { address } = yield* deployedAccount()
        const decorated = client.extend(nameraActions())

        yield* Effect.promise(async () => {
          assert.deepStrictEqual(
            await decorated.namera.account.detect({ address }),
            await SmartAccount.detect(client, { address })
          )
          assert.strictEqual(
            await decorated.namera.account.isSessionsInstalled({ address }),
            await SmartAccount.isSessionsInstalled(client, { address })
          )
          assert.deepStrictEqual(
            await decorated.namera.account.getOwners({ address }),
            await SmartAccount.getOwners(client, { address })
          )
        })
      }))
  })
})
