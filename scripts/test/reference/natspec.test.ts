import { assert, describe, it } from "@effect/vitest"

import { buildNatSpec, parseNatSpec, parseSolidity, sourceMemberDoc } from "../../reference/natspec.ts"

const source = `
// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

/// @dev Raised by every policy.
error PolicyNotInitialized(bytes32 id, address account);

interface IPolicy {
    /// @notice Checks \`userOp\`.
    /// @param id The configuration.
    /// @return The validation data.
    function check(bytes32 id, bytes calldata userOp) external returns (uint256);
}

/// @title SpendPolicy
/// @notice Budgets per token.
/// @dev Packed limits.
/// - one
/// - two
// slither-disable-next-line missing-inheritance
contract SpendPolicy is IPolicy, Base(1) {
    /// @notice The most limits.
    uint256 public constant MAX_LIMITS = 7;

    /// @inheritdoc IPolicy
    /// @custom:security Charges before it checks.
    function check(
        bytes32 id,
        bytes calldata userOp
    ) external returns (uint256) {
        return 0;
    }

    /// @notice Usage.
    /// @return used what was used
    function usage(bytes32 id) external view returns (uint256 used) {}

    /// @notice Not attached: a blank line follows.

    function untouched() external {}
}
`

describe("parseNatSpec", () => {
  it("reads untagged text as the notice and keeps a tag's lines", () => {
    const doc = parseNatSpec(["Does it.", "@dev Line one", "line two", "@param a The a.", "@custom:security Careful."])
    assert.strictEqual(doc.notice, "Does it.")
    assert.strictEqual(doc.dev, "Line one\nline two")
    assert.deepStrictEqual(doc.params, { a: "The a." })
    assert.deepStrictEqual(doc.custom, { security: "Careful." })
  })
})

describe("parseSolidity", () => {
  const contracts = parseSolidity(source)

  it("reads contracts with their bases and NatSpec past plain comments", () => {
    const spend = contracts.find((contract) => contract.name === "SpendPolicy")!
    assert.deepStrictEqual(spend.bases, ["IPolicy", "Base"])
    assert.strictEqual(spend.doc?.title, "SpendPolicy")
    assert.strictEqual(spend.doc?.dev, "Packed limits.\n- one\n- two")
  })

  it("reads members with their arity, public variables as getters, and file-level errors", () => {
    const spend = contracts.find((contract) => contract.name === "SpendPolicy")!
    assert.deepStrictEqual(spend.members.map(({ kind, name, arity }) => [kind, name, arity]), [
      ["function", "MAX_LIMITS", 0],
      ["function", "check", 2],
      ["function", "usage", 1]
    ])
    const file = contracts.find((contract) => contract.name === "")!
    assert.deepStrictEqual(file.members.map((member) => member.name), ["PolicyNotInitialized"])
  })

  it("resolves @inheritdoc and adds the member's own tags", () => {
    const doc = sourceMemberDoc(contracts, "SpendPolicy", { kind: "function", name: "check", arity: 2 })
    assert.strictEqual(doc?.notice, "Checks `userOp`.")
    assert.deepStrictEqual(doc?.params, { id: "The configuration." })
    assert.deepStrictEqual(doc?.custom, { security: "Charges before it checks." })
  })

  it("finds errors declared outside the contract, and nothing for undocumented members", () => {
    const error = sourceMemberDoc(contracts, "SpendPolicy", { kind: "error", name: "PolicyNotInitialized", arity: 2 })
    assert.strictEqual(error?.dev, "Raised by every policy.")
    assert.isUndefined(sourceMemberDoc(contracts, "SpendPolicy", { kind: "function", name: "untouched", arity: 0 }))
  })
})

describe("buildNatSpec", () => {
  it("merges devdoc and userdoc by signature, errors as arrays", () => {
    const docs = buildNatSpec(
      {
        title: "SpendPolicy",
        details: "Packed.",
        methods: { "check(bytes32,bytes)": { params: { id: "The configuration." }, returns: { _0: "Data." } } },
        errors: { "Bad(uint256)": [{ details: "Bad input." }] }
      },
      { notice: "Budgets.", methods: { "check(bytes32,bytes)": { notice: "Checks." } } }
    )
    assert.strictEqual(docs.contract?.notice, "Budgets.")
    assert.strictEqual(docs.contract?.dev, "Packed.")
    const check = docs.member("function", "check(bytes32,bytes)")
    assert.strictEqual(check?.notice, "Checks.")
    assert.deepStrictEqual(check?.returns, { _0: "Data." })
    assert.strictEqual(docs.member("error", "Bad(uint256)")?.dev, "Bad input.")
    assert.isUndefined(docs.member("event", "Missing()"))
  })
})
