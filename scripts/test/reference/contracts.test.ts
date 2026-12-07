import { NodeServices } from "@effect/platform-node"
import { assert, describe, it } from "@effect/vitest"
import { Effect, FileSystem, Path } from "effect"

import { abiSignature, packageContracts, soliditySignature } from "../../reference/contracts.ts"
import { parseSolidity } from "../../reference/natspec.ts"
import { contractPages } from "../../reference/pages.ts"

const abi = [
  {
    type: "function",
    name: "usage",
    inputs: [
      { name: "configId", type: "bytes32", internalType: "bytes32" },
      {
        name: "policies",
        type: "tuple[]",
        internalType: "struct PolicyData[]",
        components: [{ name: "policy", type: "address" }, { name: "initData", type: "bytes" }]
      }
    ],
    outputs: [{ name: "used", type: "uint256", internalType: "uint256" }],
    stateMutability: "view"
  },
  {
    type: "event",
    name: "PolicySet",
    inputs: [{ name: "id", type: "bytes32", indexed: true, internalType: "bytes32" }],
    anonymous: false
  },
  { type: "error", name: "InvalidLimit", inputs: [{ name: "index", type: "uint256", internalType: "uint256" }] }
] as const

const SpendPolicy = {
  abiV1: abi,
  v1: {
    label: "namera.spend-policy.v1",
    address: "0x22f3bdaB649723bA20Ed5ecfFC758A64644Fa567",
    abi,
    deployments: { 84532: {}, 8453: {} }
  }
}

const source = `
/// @title SpendPolicy
/// @notice Budgets per token. Across every call.
contract SpendPolicy {
    /// @notice What was used.
    /// @param configId The configuration.
    /// @return used The amount.
    function usage(bytes32 configId, PolicyData[] calldata policies) external view returns (uint256 used) {}

    /// @notice A limit is malformed.
    error InvalidLimit(uint256 index);
}
`

describe("contract reference", () => {
  it("reads the versioned contracts of the package and skips other exports", () => {
    const contracts = packageContracts({ SpendPolicy, External: { kernel: {} } })
    assert.deepStrictEqual(contracts.map(({ name, slug }) => [name, slug]), [["SpendPolicy", "spend-policy"]])
    assert.deepStrictEqual(contracts[0]!.versions[0]!.chainIds, [8453, 84532])
  })

  it("writes solc's signature and the Solidity declaration of a member", () => {
    assert.strictEqual(abiSignature(abi[0]), "usage(bytes32,(address,bytes)[])")
    assert.strictEqual(
      soliditySignature(abi[0]),
      "function usage(bytes32 configId, PolicyData[] policies) external view returns (uint256 used)"
    )
    assert.strictEqual(soliditySignature(abi[1]), "event PolicySet(bytes32 indexed id)")
  })

  it.effect("renders NatSpec from the sources when there is no build output, and the addresses per chain", () =>
    Effect.gen(function*() {
      const fs = yield* FileSystem.FileSystem
      const path = yield* Path.Path
      const out = path.join(yield* fs.makeTempDirectoryScoped({ prefix: "reference-out-" }), "out")

      const pages = yield* contractPages({
        contracts: packageContracts({ SpendPolicy }),
        sources: parseSolidity(source),
        out,
        chainName: (chainId) => (chainId === 8453 ? "Base" : undefined)
      })

      const page = pages.find((entry) => entry.file === "contracts/spend-policy.mdx")!.content
      assert.include(page, "description: \"Budgets per token.\"")
      assert.include(page, "Budgets per token. Across every call.")
      assert.include(page, "| `namera.spend-policy.v1` | Base | 8453 | `0x22f3bdaB649723bA20Ed5ecfFC758A64644Fa567` |")
      assert.include(page, "| `namera.spend-policy.v1` | 84532 | 84532 |")
      assert.include(page, "### usage [#usage]")
      assert.include(page, "| `configId` | `bytes32` | The configuration. |")
      assert.include(page, "| `used` | `uint256` | The amount. |")
      assert.include(page, "## Events [#events]")
      assert.include(page, "A limit is malformed.")
      const meta = JSON.parse(pages.find((entry) => entry.file === "contracts/meta.json")!.content)
      assert.deepStrictEqual(meta.pages, ["---Policies---", "spend-policy"])
    }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)))

  it.effect("prefers the member NatSpec of the Foundry build output", () =>
    Effect.gen(function*() {
      const fs = yield* FileSystem.FileSystem
      const path = yield* Path.Path
      const out = yield* fs.makeTempDirectoryScoped({ prefix: "reference-out-" })
      yield* fs.makeDirectory(path.join(out, "SpendPolicy.sol"))
      yield* fs.writeFileString(
        path.join(out, "SpendPolicy.sol", "SpendPolicy.json"),
        JSON.stringify({
          metadata: {
            output: {
              devdoc: { methods: {} },
              userdoc: { methods: { "usage(bytes32,(address,bytes)[])": { notice: "Usage, as solc read it." } } }
            }
          }
        })
      )

      const pages = yield* contractPages({
        contracts: packageContracts({ SpendPolicy }),
        sources: parseSolidity(source),
        out,
        chainName: () => undefined
      })

      const page = pages.find((entry) => entry.file === "contracts/spend-policy.mdx")!.content
      assert.include(page, "Usage, as solc read it.")
      assert.notInclude(page, "What was used.")
      // What the build leaves out still comes from the sources.
      assert.include(page, "| `configId` | `bytes32` | The configuration. |")
    }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)))
})
