import { assert, describe, it } from "@effect/vitest"
import { Grant, GrantError, Policy, Session, SessionKey } from "@namera-ai/sdk"
import { toTypedData } from "@namera-ai/sdk/internal/core/grant/typedData"
import * as SignatureErc6492 from "ox/erc6492/SignatureErc6492"
import { createPublicClient, encodeAbiParameters, http, keccak256, parseAbiParameters } from "viem"
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts"
import { base } from "viem/chains"

import { account, grantOf, passkey, sessions, USDC } from "../../fixtures/grants.test-utils.ts"

const reasonOf = (thunk: () => unknown) => {
  try {
    thunk()
  } catch (error) {
    assert.isTrue(GrantError.isGrantError(error))
    return (error as GrantError.GrantError).reason
  }
  return assert.fail("expected a GrantError")
}

describe("Grant.serialize and Grant.parse", () => {
  for (const [index, session] of sessions.entries()) {
    it(`round-trip a grant through JSON and the token (session ${index})`, () => {
      const grant = grantOf(session)
      const json = Grant.serialize(grant)
      const token = Grant.serialize(grant, { format: "token" })

      assert.isTrue(token.startsWith("nmr1_"))
      assert.match(token, /^nmr1_[A-Za-z0-9_-]+$/)
      assert.deepStrictEqual(Grant.parse(json), grant)
      assert.deepStrictEqual(Grant.parse(token), grant)
      // Canonical: serializing the parsed grant gives the same text.
      assert.strictEqual(Grant.serialize(Grant.parse(token)), json)
    })
  }

  // Grants stay version 1 through the release candidates, but 2.0.0-rc.0's ECDSA session keys were
  // `abi.encode(threshold, signers)`: such a grant's id is that config's permission id, which no session has now.
  it("refuses a 2.0.0-rc.0 grant, as text or as an object passed to Grant.toAccount, asking for a new grant", async () => {
    const current = grantOf(sessions[0]!)
    const signer = current.session.signer as Extract<Grant.Grant["session"]["signer"], { readonly type: "ecdsa" }>
    const rc0Config = encodeAbiParameters(parseAbiParameters("uint256, address[]"), [
      BigInt(signer.threshold),
      signer.signers
    ])
    const rc0 = {
      ...current,
      id: keccak256(encodeAbiParameters(parseAbiParameters("address, bytes, bytes32"), [
        current.chains[0]!.contracts.ecdsaSessionValidator,
        rc0Config,
        current.session.salt
      ]))
    }

    const reason = reasonOf(() => Grant.parse(Grant.serialize(rc0)))
    assert.deepInclude(reason, { _tag: "Malformed", recreate: true })
    assert.match((reason as GrantError.Malformed).hint, /new grant/)
    // Any other mismatched id stays a plain Malformed.
    assert.notDeepInclude(reasonOf(() => Grant.parse({ ...current, id: keccak256("0x01") })), { recreate: true })

    // No request reaches the client: the grant is checked first.
    const client = createPublicClient({ chain: base, transport: http("http://127.0.0.1:1") })
    const refused = await Grant.toAccount(client, {
      grant: rc0,
      signer: privateKeyToAccount(generatePrivateKey())
    }).then(() => assert.fail("expected a GrantError"), (error: unknown) => error as GrantError.GrantError)
    assert.deepInclude(refused.reason, { _tag: "Malformed", recreate: true })
  })

  it("refuses other versions, unknown fields, and a session that isn't the grant's", () => {
    const grant = JSON.parse(Grant.serialize(grantOf(sessions[0]!))) as Record<string, unknown>

    assert.deepInclude(reasonOf(() => Grant.parse({ ...grant, version: 2 })), {
      _tag: "VersionUnsupported",
      version: 2
    })
    assert.strictEqual(reasonOf(() => Grant.parse(JSON.stringify({ ...grant, privateKey: "0x01" })))._tag, "Malformed")
    assert.strictEqual(
      reasonOf(() => Grant.parse(JSON.stringify({ ...grant, id: `0x${"00".repeat(32)}` })))._tag,
      "Malformed"
    )
    assert.strictEqual(
      reasonOf(() =>
        Grant.parse(JSON.stringify({ ...grant, session: { ...(grant.session as object), validUntil: "never" } }))
      )._tag,
      "Malformed"
    )
    assert.strictEqual(reasonOf(() => Grant.parse(JSON.stringify({ ...grant, chains: [] })))._tag, "Malformed")
    // Namera supports Kernel only: a grant for another account type is malformed.
    assert.strictEqual(
      reasonOf(() => Grant.parse(JSON.stringify({ ...grant, accountType: { type: "nexus", version: "1.3.3" } })))._tag,
      "Malformed"
    )
    assert.strictEqual(reasonOf(() => Grant.parse("not a grant"))._tag, "Malformed")
    assert.strictEqual(reasonOf(() => Grant.parse("nmr1_***"))._tag, "Malformed")
  })
})

describe("Grant.from", () => {
  it("needs a signature on every chain, keeping it without an ERC-6492 wrapper", () => {
    const grant = grantOf(sessions[0]!)
    const prepared = { ...grant, typedData: toTypedData([]) }
    assert.deepInclude(reasonOf(() => Grant.from({ ...prepared, signatures: { 8453: "0x1234" } })), {
      _tag: "InvalidSignature",
      chain: "eip155:10"
    })

    const raw = "0x1234"
    const wrapped = SignatureErc6492.wrap({ to: account, data: "0xabcd", signature: raw })
    const signed = Grant.from({ ...prepared, signatures: { 8453: wrapped, 10: raw } })
    assert.deepStrictEqual(signed.chains.map((chain) => chain.signature), [raw, raw])
  })
})

describe("Grant.updateCalls", () => {
  // Internal review, finding 10: with Policy.anyCall kept, a removed call policy's calls would go through the
  // fallback without its conditions.
  it("refuses removing a call policy while Policy.anyCall stays, and allows it with anyCall removed too", () => {
    const transfer = Policy.erc20Transfer({ token: USDC, to: [account], amount: { lte: 1n } })
    const anyCall = Policy.anyCall({ unsafe: true })
    const gas = Policy.gas({ maxCost: 10n ** 16n, period: "day" })
    const grant = grantOf(
      Session.from({
        signer: SessionKey.ecdsa(account),
        validUntil: 2_000_000_000,
        unsafe: true,
        policies: [transfer, anyCall, gas]
      })
    )

    assert.deepInclude(reasonOf(() => Grant.updateCalls(grant, { remove: [transfer] })), {
      _tag: "RemovalWidens",
      index: 0
    })
    const { calls, session } = Grant.updateCalls(grant, { remove: [transfer, anyCall] })
    // disableActionId for the transfer's action and the fallback's, then enableSessions.
    assert.deepStrictEqual(calls.map((call) => call.data?.slice(0, 10)), ["0x96e72962", "0x96e72962", "0x80221f71"])
    assert.notDeepInclude(session.policies, anyCall)
  })
})

describe("Grant.describe", () => {
  it("names the account and chains, then the session, recomputed rather than read from the summary", () => {
    const grant = { ...grantOf(sessions[0]!), summary: ["May do anything."] }
    const lines = Grant.describe(grant)

    assert.strictEqual(lines[0], `For the kernel account ${account} on eip155:8453, eip155:10.`)
    assert.deepStrictEqual(lines.slice(1), Session.describe(grant.session))
    assert.notInclude(lines, "May do anything.")
  })
})

describe("Grant.parse on a malformed session key", () => {
  // Found by mutating grants (017b): each threw a TypeError or an ox error instead of a GrantError, or (a string
  // threshold) was accepted.
  const signerOf = (index: number) => {
    const grant = JSON.parse(Grant.serialize(grantOf(sessions[index]!))) as { session: { signer: object } }
    return (signer: unknown) => JSON.stringify({ ...grant, session: { ...grant.session, signer } })
  }
  const ecdsa = signerOf(0)
  const passkeys = signerOf(1)
  const key = { publicKey: passkey, requireUserVerification: true }

  it("refuses it as Malformed", () => {
    for (
      const grant of [
        ecdsa({ type: "ecdsa", threshold: 1, signers: null }),
        ecdsa({ type: "ecdsa", threshold: 1, signers: [1] }),
        ecdsa({ type: "ecdsa", threshold: 1, signers: ["0x12"] }),
        ecdsa({ type: "ecdsa", threshold: "1", signers: ["0x70997970C51812dc3A010C7d01b50e0d17dc79C8"] }),
        ecdsa({ type: "ecdsa", signers: ["0x70997970C51812dc3A010C7d01b50e0d17dc79C8"] }),
        passkeys({ type: "passkey", threshold: 1, passkeys: {} }),
        passkeys({ type: "passkey", threshold: 1, passkeys: [null] }),
        passkeys({ type: "passkey", threshold: 1, passkeys: [{ ...key, publicKey: 5 }] }),
        passkeys({ type: "passkey", threshold: 1, passkeys: [{ ...key, publicKey: "0x12" }] }),
        passkeys({ type: "passkey", threshold: 1, passkeys: [{ ...key, requireUserVerification: "yes" }] })
      ]
    ) {
      assert.strictEqual(reasonOf(() => Grant.parse(grant))._tag, "Malformed", grant)
    }
  })
})
