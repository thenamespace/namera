import * as Config from "effect/Config"
import * as ConfigProvider from "effect/ConfigProvider"
import * as Console from "effect/Console"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import * as Option from "effect/Option"
import * as Path from "effect/Path"
import * as Schema from "effect/Schema"

import { SetupError } from "../errors.ts"
import { Tools } from "../services/Tools.ts"
import type { Chain } from "./schema.ts"
import { contractsDir } from "./workspace.ts"

/**
 * Configuration from the process environment, falling back to `contracts/.env` when it exists, so
 * the deployer account, RPC key and verifier keys never need to be passed as flags.
 */
export const layer = Layer.unwrap(
  Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const path = yield* Path.Path
    const dotEnv = path.join(contractsDir, ".env")
    const env = ConfigProvider.fromEnv()
    if (!(yield* fs.exists(dotEnv))) return ConfigProvider.layer(env)
    const fileProvider = yield* ConfigProvider.fromDotEnv({ path: dotEnv })
    return ConfigProvider.layer(ConfigProvider.orElse(env, fileProvider))
  })
)

const optionalConfig = (name: string) =>
  Config.String(name).pipe(
    Config.option,
    Effect.mapError((cause) => SetupError.make({ message: `${name}: ${String(cause)}` }))
  )

/** `foundry.toml`'s `[rpc_endpoints]`, by chain slug, with forge's `${VAR}` placeholders left in. */
const ForgeEndpoints = Schema.Struct({ rpc_endpoints: Schema.Record(Schema.String, Schema.String) })

/** `template` with each `${VAR}` replaced by its configured value, or `None` when one is not set. */
const interpolate = Effect.fnUntraced(function*(template: string) {
  let url = template
  for (const [placeholder, name] of template.matchAll(/\$\{(\w+)\}/g)) {
    const value = yield* optionalConfig(name!)
    if (Option.isNone(value)) return Option.none<string>()
    url = url.replace(placeholder, value.value)
  }
  return Option.some(url)
})

/**
 * The RPC endpoint of `chain`: `override`, else its `foundry.toml` endpoint (named by its slug) once every variable
 * the endpoint names is set, else its public RPC.
 */
export const rpcUrl = Effect.fn("environment.rpcUrl")(function*(
  chain: Chain,
  override: Option.Option<string>
) {
  if (Option.isSome(override)) return override.value
  const tools = yield* Tools
  const { rpc_endpoints } = yield* tools.run("forge", ["config", "--json"], { cwd: contractsDir }).pipe(
    Effect.flatMap(Schema.decodeUnknownEffect(Schema.fromJsonString(ForgeEndpoints))),
    Effect.mapError((cause) => SetupError.make({ message: `forge config: ${String(cause)}` }))
  )
  const template = rpc_endpoints[chain.slug]
  if (template === undefined) return chain.publicRpc
  const url = yield* interpolate(template)
  if (Option.isSome(url)) return url.value
  yield* Console.log(`${chain.slug}: foundry.toml's endpoint needs an unset variable, using ${chain.publicRpc}`)
  return chain.publicRpc
})

/** The `cast wallet` keystore that signs deployments. */
export const deployerAccount = optionalConfig("DEPLOYER_ACCOUNT").pipe(
  Effect.flatMap(
    Option.match({
      onNone: () =>
        Effect.fail(
          SetupError.make({ message: "DEPLOYER_ACCOUNT is not set (a cast wallet keystore)" })
        ),
      onSome: Effect.succeed
    })
  )
)

/** The Etherscan V2 API key, if set. */
export const etherscanApiKey = optionalConfig("ETHERSCAN_API_KEY").pipe(
  Effect.map(Option.filter((key) => key.length > 0))
)
