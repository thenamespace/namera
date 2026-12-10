import { Bundler, Chain, Devnet, SetupModule } from "devnet/effect"
import { aa } from "devnet/modules/aa"
import { Effect, Schema } from "effect"
import { keccak256, stringToHex } from "viem"

// The devnet the SDK's chain tests run on: two chains (the second for multichain tests) with EntryPoint 0.7, Kernel
// 3.3 (its factory staked on the FactoryStaker, as on every mainnet) and Namera's contracts at their production
// addresses. The dev bundler validates every user operation against ERC-7562 (`validation: "full"`), as the shared
// mempool does, so a test never relies on a lenient bundler.

const contractsDir = new URL("../../../../contracts/", import.meta.url).pathname

const ContractsConfig = Schema.fromJsonString(Schema.Struct({
  contracts: Schema.Array(Schema.Struct({ artifact: Schema.String, label: Schema.String }))
}))

/**
 * Deploys every contract in `contracts/script/config/contracts.json` from the Foundry build, through the CREATE2
 * factory with `keccak256(label)` as the salt, as `Deploy.s.sol` does: each lands at its production address. The
 * build's files are part of the cache key, so a rebuilt contract redeploys.
 */
const namera = SetupModule.make({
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

/** @internal */
export default class Namera extends Devnet.make("namera")
  .add({ first: Chain.ethereum({ chainId: 31337 }), second: Chain.ethereum({ chainId: 31338 }) })
  .enable(
    aa({
      chains: ["first", "second"],
      entryPoints: ["0.7"],
      accounts: ["kernel@3.3"],
      paymaster: false,
      bundler: Bundler.dev({ validation: "full" })
    }),
    namera
  )
{}
