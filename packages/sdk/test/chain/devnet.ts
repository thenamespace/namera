import { Bundler, Chain, Devnet, SetupModule } from "devnet/effect"
import { aa } from "devnet/modules/aa"
import { Effect, Schema } from "effect"
import { keccak256, stringToHex } from "viem"

// The devnet the SDK's chain tests run on: two chains (the second for multichain tests) with EntryPoint 0.7, Kernel
// 3.3 (its factory staked on the FactoryStaker, as on every mainnet) and Namera's contracts at their production
// addresses. Every user operation is checked against ERC-7562, as the shared mempool does: by devnet's dev bundler
// (`validation: "full"`) by default, or by Alto or Rundler in safe mode (`NAMERA_BUNDLER=alto|rundler`), so the same
// suite proves the SDK against each.

const contractsDir = new URL("../../../../contracts/", import.meta.url).pathname

const ContractsConfig = Schema.fromJsonString(Schema.Struct({
  contracts: Schema.Array(Schema.Struct({ artifact: Schema.String, label: Schema.String }))
}))

/**
 * Deploys every contract in `contracts/script/config/contracts.json` from the Foundry build, through the CREATE2
 * factory with `keccak256(label)` as the salt, as `Deploy.s.sol` does: each lands at its production address. The
 * build's files are part of the cache key, so a rebuilt contract redeploys. The ai-docs examples' devnet reuses it.
 *
 * @internal
 */
export const namera = SetupModule.make({
  name: "namera",
  chains: ["first", "second"],
  setup: Effect.fnUntraced(function*(ctx: SetupModule.Context<{}>) {
    const config = yield* ctx.readFile(`${contractsDir}script/config/contracts.json`).pipe(
      Effect.map((bytes) => new TextDecoder().decode(bytes)),
      Effect.flatMap(Schema.decodeUnknownEffect(ContractsConfig)),
      Effect.orDie
    )
    const deployed: Record<string, `0x${string}`> = {}
    for (const { artifact, label } of config.contracts) {
      const built = yield* ctx.artifact.foundry({ contract: artifact, out: `${contractsDir}out` })
      const ref = yield* ctx.deploy({ label, artifact: built, salt: keccak256(stringToHex(label)) })
      deployed[label] = ref.address
    }
    return deployed
  })
})

/** The bundler the suite runs against. */
export const bundler: "dev" | "alto" | "rundler" = (() => {
  const name = process.env["NAMERA_BUNDLER"] ?? "dev"
  if (name === "dev" || name === "alto" || name === "rundler") return name
  throw new Error(`NAMERA_BUNDLER must be dev, alto or rundler, not ${name}`)
})()

/** Rundler checks validity windows against the wall clock, so tests that need the chain's time skip it. */
export const chainTime = bundler !== "rundler"

const bundlers = {
  dev: () => Bundler.dev({ validation: "full" }),
  // `NAMERA_ALTO_BUNDLING=auto` runs Alto on its own interval instead of devnet's flush.
  alto: () => Bundler.alto({ bundling: process.env["NAMERA_ALTO_BUNDLING"] === "auto" ? "auto" : "manual" }),
  // Rundler 0.11 charges the Kernel factory's CREATE2 to the account and refuses every factory deploy in safe mode,
  // though ERC-7562 (OP-031) allows it. Production bundlers run these deploys unsafe too; Alto keeps the ERC-7562 check.
  rundler: () => Bundler.rundler({ safeMode: false })
}

/** @internal */
export default class Namera extends Devnet.make("namera")
  .add({ first: Chain.ethereum({ chainId: 31337 }), second: Chain.ethereum({ chainId: 31338 }) })
  .enable(
    aa({
      chains: ["first", "second"],
      entryPoints: ["0.7"],
      accounts: ["kernel@3.3"],
      paymaster: false,
      bundler: bundlers[bundler]()
    }),
    namera
  )
{}
