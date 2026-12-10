import { assert, describe, it } from "@effect/vitest"
import { GrantError, GrantRequest, Session, SessionError } from "@namera-ai/sdk"

import { account, sessions, USDC } from "../../fixtures/grants.test-utils.ts"

const request = (overrides: Partial<GrantRequest.create.Options> = {}) =>
  GrantRequest.create({
    session: sessions[0]!,
    account: account.toLowerCase() as `0x${string}`,
    chainIds: [8453],
    requester: { name: "Research agent", url: "https://agent.example" },
    reason: "Pay for API calls",
    expiresAt: 2_000_000_000,
    ...overrides
  })

const thrown = (f: () => unknown): unknown => {
  try {
    f()
  } catch (error) {
    return error
  }
  return assert.fail("expected a throw")
}

const malformed = (input: unknown) => {
  const error = thrown(() => GrantRequest.parse(input))
  assert.isTrue(GrantError.isGrantError(error), String(error))
  return (error as GrantError.GrantError).reason
}

describe("GrantRequest", () => {
  it("round-trips through JSON and the nmrq1_ token, account checksummed", () => {
    const built = request()
    assert.strictEqual(built.account, account)
    assert.isTrue(GrantRequest.isGrantRequest(built))

    const token = GrantRequest.serialize(built, { format: "token" })
    assert.isTrue(token.startsWith("nmrq1_"))
    assert.deepStrictEqual(GrantRequest.parse(token), built)
    assert.deepStrictEqual(GrantRequest.parse(GrantRequest.serialize(built)), built)
  })

  it("keeps a minimal request to the session alone", () => {
    const built = GrantRequest.create({ session: sessions[1]! })
    assert.deepStrictEqual(Object.keys(built).sort(), ["session", "type", "version"])
    assert.deepStrictEqual(GrantRequest.parse(GrantRequest.serialize(built, { format: "token" })), built)
  })

  it("gives the owner a session to sign as it is, or tightened", () => {
    const { session } = GrantRequest.parse(GrantRequest.serialize(request(), { format: "token" }))
    assert.deepStrictEqual(session, sessions[0])
  })

  it("describes who asks, why, where and until when, then the session", () => {
    const lines = GrantRequest.describe(request())
    assert.strictEqual(
      lines[0],
      `Research agent (https://agent.example) asks for a session on ${account} on chain 8453.`
    )
    assert.strictEqual(lines[1], "Reason given: Pay for API calls")
    assert.strictEqual(lines[2], "The request expires at 2033-05-18T03:33:20.000Z.")
    assert.deepStrictEqual(lines.slice(3), Session.describe(sessions[0]!))
  })

  it("refuses requests it can't trust: unknown fields, bad fields, other versions, broken tokens", () => {
    const json = JSON.parse(GrantRequest.serialize(request())) as Record<string, unknown>
    assert.strictEqual(malformed({ ...json, extra: 1 })._tag, "Malformed")
    assert.strictEqual(malformed({ ...json, type: "grant" })._tag, "Malformed")
    assert.strictEqual(malformed({ ...json, requester: { url: "javascript:alert(1)" } })._tag, "Malformed")
    assert.strictEqual(malformed({ ...json, chainIds: [0] })._tag, "Malformed")
    assert.strictEqual(malformed({ ...json, version: 2 })._tag, "VersionUnsupported")
    assert.strictEqual(
      malformed({
        ...json,
        session: { ...(json["session"] as object), signer: { type: "ecdsa", threshold: 1, signers: [] } }
      })
        ._tag,
      "Malformed"
    )
    assert.strictEqual(malformed("nmrq1_!!")._tag, "Malformed")
    assert.strictEqual(malformed("not json")._tag, "Malformed")
  })

  it("refuses to build a request with a malformed field", () => {
    const error = thrown(() => request({ account: "0x1234" }))
    assert.isTrue(SessionError.isSessionError(error))
    assert.isTrue(GrantRequest.isGrantRequest(request({ account: USDC })))
  })
})
