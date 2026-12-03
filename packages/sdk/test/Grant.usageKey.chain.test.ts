import { afterEach, assert, beforeEach, describe, it } from "@effect/vitest"
import { Grant, Policy, PolicyViolationError, Session, SessionKey } from "@namera-ai/sdk"
import { type Hex, keccak256, stringToHex } from "viem"
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts"

import { client, devnet } from "./accounts/accounts.test-utils.ts"
import { deployedAccount } from "./session.test-utils.ts"

// Usage keys on the devnet (safe-mode alto, so every keyed counter is ERC-7562 associated storage): a renewed agent's
// session (a new key, the same usage key) shares the account's daily count and gas with the session it replaces.

const recipient = privateKeyToAccount(generatePrivateKey()).address
const agentKey = keccak256(stringToHex("agent 1"))

const grantOn = async (account: Awaited<ReturnType<typeof deployedAccount>>, usageKey?: Hex) => {
  const sessionKey = privateKeyToAccount(generatePrivateKey())
  const session = Session.from({
    signer: SessionKey.ecdsa(sessionKey.address),
    validUntil: Session.now() + 30 * 86400,
    policies: [
      Policy.nativeTransfer({ to: recipient }),
      Policy.rateLimit({ count: 2, period: "day", usageKey }),
      Policy.gas({ maxCost: 10n ** 18n, period: "day", usageKey })
    ]
  })
  return { sessionKey, grant: await Grant.create({ account, session }) }
}

const send = async (enabled: Awaited<ReturnType<typeof grantOn>>, check = true) => {
  const agent = await Grant.toAccount(client, { grant: enabled.grant, signer: enabled.sessionKey, check })
  const bundler = devnet.bundlerClient(agent)
  const hash = await bundler.sendUserOperation({ calls: [{ to: recipient, value: 1n }] })
  await devnet.sendBundleNow()
  return bundler.waitForUserOperationReceipt({ hash })
}

const used = async (grant: Grant.Grant) => {
  const { limits } = await Grant.getStatus(client, { grant })
  const of = (kind: string) => limits.find((limit) => limit.kind === kind)!
  return { count: of("rateLimit").used, gas: of("gas").used, usageKey: of("rateLimit").usageKey }
}

describe("usage keys", { concurrent: false }, () => {
  devnet.isolate({ beforeEach, afterEach })

  // The agent's first session, with one of its two operations for the day sent.
  let account: Awaited<ReturnType<typeof deployedAccount>>
  let first: Awaited<ReturnType<typeof grantOn>>
  beforeEach(async () => {
    account = await deployedAccount()
    first = await grantOn(account, agentKey)
    assert.isTrue((await send(first)).success)
  })

  it("share a day's count and gas between sessions with the same key", async () => {
    const renewed = await grantOn(account, agentKey)
    const before = await used(first.grant)

    // Before its session is enabled, the renewal already sees the shared usage.
    assert.deepStrictEqual(await used(renewed.grant), before)
    assert.strictEqual(before.count, 1n)
    assert.isTrue(before.gas > 0n)
    assert.strictEqual(before.usageKey, agentKey)

    assert.isTrue((await send(renewed)).success)
    assert.strictEqual((await used(first.grant)).count, 2n)
    const refused = await send(first).then(
      () => assert.fail("expected the shared count to be spent"),
      (error: unknown) => error as PolicyViolationError.PolicyViolationError
    )
    assert.isTrue(PolicyViolationError.isPolicyViolationError(refused), String(refused))
    assert.strictEqual(refused.reason._tag, "RateLimited")
    // Unchecked, the contract refuses it in validation, under the bundler's tracing.
    const rejected = await send(first, false).then(
      () => assert.fail("expected the bundler to reject it"),
      (error: unknown) => String(error)
    )
    assert.include(rejected, "AA23")
  })

  it("count apart under another key or none", async () => {
    const other = await grantOn(account, keccak256(stringToHex("agent 2")))
    const unkeyed = await grantOn(account)

    assert.deepStrictEqual(await used(other.grant), { count: 0n, gas: 0n, usageKey: keccak256(stringToHex("agent 2")) })
    assert.deepStrictEqual(await used(unkeyed.grant), { count: 0n, gas: 0n, usageKey: undefined })
    assert.isTrue((await send(other)).success)
    assert.strictEqual((await used(first.grant)).count, 1n)
  })
})

describe("usage keys on value budgets", { concurrent: false }, () => {
  devnet.isolate({ beforeEach, afterEach })

  const valueGrant = async (account: Awaited<ReturnType<typeof deployedAccount>>) => {
    const sessionKey = privateKeyToAccount(generatePrivateKey())
    const session = Session.from({
      signer: SessionKey.ecdsa(sessionKey.address),
      validUntil: Session.now() + 30 * 86400,
      policies: [
        Policy.nativeTransfer({ to: recipient }),
        Policy.value({ amount: 1n, period: "day", usageKey: agentKey }),
        Policy.gas({ maxCost: 10n ** 18n, period: "day" })
      ]
    })
    return { sessionKey, grant: await Grant.create({ account, session }) }
  }

  it("share a day's native value between a session and its renewal", async () => {
    const account = await deployedAccount()
    const first = await valueGrant(account)
    assert.isTrue((await send(first)).success)

    const renewed = await valueGrant(account)
    const { limits } = await Grant.getStatus(client, { grant: renewed.grant })
    const value = limits.find((limit) => limit.kind === "value")!
    assert.strictEqual(value.used, 1n)
    assert.strictEqual(value.usageKey, agentKey)

    const refused = await send(renewed).then(
      () => assert.fail("expected the shared value budget to be spent"),
      (error: unknown) => error as PolicyViolationError.PolicyViolationError
    )
    assert.strictEqual(refused.reason._tag, "ValueLimitExceeded")
  })
})
