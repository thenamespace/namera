# Installation

Install the Namera SDK, @namera-ai/sdk, with its viem and effect peers, check your runtime and TypeScript settings, and pick the right entry point.

This guide installs `@namera-ai/sdk` and explains what each of its entry points is for.

## Prerequisites

- Node 22.19 or later, Bun, Deno, Cloudflare Workers or a modern browser. See [Runtimes](#runtimes).
- A package manager: pnpm, npm, yarn or bun.

## Install the SDK

Version 2 is not compatible with version 1. If the project has `@namera-ai/sdk` 1.x, replace it.

**pnpm**

```sh
pnpm add @namera-ai/sdk viem
```

**npm**

```sh
npm install @namera-ai/sdk viem
```

**yarn**

```sh
yarn add @namera-ai/sdk viem effect
```

**bun**

```sh
bun add @namera-ai/sdk viem
```

`viem` and `effect` are peer dependencies, so your app and the SDK share one copy of each. The SDK runs on `effect`
internally, even behind the Promise API: pnpm, npm and bun install it for you, and Yarn needs it named, as above. Add
it to your own `package.json` only when you import `effect` yourself (the Effect API, `@namera-ai/sdk/effect`).

## Add optional peers

Three peers are optional. Install one only when you use the feature that needs it.

| Peer                     | Version   | Needed for                                                    |
| ------------------------ | --------- | ------------------------------------------------------------- |
| `viem`                   | `^2.58.4` | Always                                                        |
| `effect`                 | `^4.1.5`  | Always                                                        |
| `@napi-rs/keyring`       | `^2.1.2`  | `Keystore.osKeychain` from `@namera-ai/sdk/node`              |
| `@effect/opentelemetry`  | `^4.1.5`  | `@namera-ai/sdk/otel`                                         |
| `@opentelemetry/api`     | `^1.9.0`  | `@namera-ai/sdk/otel`                                         |

Without `@napi-rs/keyring`, every operation on an OS keychain store fails with `KeystoreError` (`Unavailable`).

## Check it works

This script builds a session in memory. It does no I/O, so it needs no network or key.

```ts
// check.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther, parseUnits } from "viem"

const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 1 }),
  policies: [
    Policy.erc20Transfer({
      token: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
      to: ["0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"],
      amount: { lte: parseUnits("25", 6) }
    }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

console.log(Session.validate(session).ok)
```

```text
true
```

## Runtimes

The SDK runs on Node 22.19 and later, Bun, Deno, Cloudflare Workers and browsers. Its CI runs the same smoke test on
Node, Bun, Deno, Chromium and Cloudflare's workerd.

Two entry points depend on the runtime:

- `@namera-ai/sdk/node` needs Node, Bun or Deno. It stores keys in files or in the OS keychain.
- `@namera-ai/sdk/browser` needs a browser. It stores keys with WebCrypto in IndexedDB.

Everything else works in every runtime listed.

## TypeScript

The SDK ships its own types. Your project needs:

- `strict` mode, which viem's and the SDK's types assume.
- A `moduleResolution` that reads the package's `exports` map: `bundler`, `node16` or `nodenext`.
- A `target` of ES2020 or later, for `bigint` literals such as `25_000000n`.

The SDK is built with TypeScript 7.

## Entry points

The SDK has two APIs with the same modules and names. The **Promise API** is `@namera-ai/sdk`; its asynchronous
functions return promises. The **Effect API** is `@namera-ai/sdk/effect`; its asynchronous functions return an
`Effect` with typed errors. See [The Effect API](./the-effect-api.md).

| Entry point                  | What it exports                                                                   |
| ---------------------------- | --------------------------------------------------------------------------------- |
| `@namera-ai/sdk`             | Every core module: `Session`, `Policy`, `Grant`, `GrantRequest`, accounts, keys, infrastructure and errors |
| `@namera-ai/sdk/accounts`    | `KernelAccount`, `SmartAccount`, `AccountError`                                   |
| `@namera-ai/sdk/keys`        | `Key`, `Keystore`, `SessionKey`, `KeystoreError`, `SessionKeyError`               |
| `@namera-ai/sdk/infra`       | `Bundler`, `Paymaster`, `Compat` and their errors                                 |
| `@namera-ai/sdk/node`        | `Keystore.file` and `Keystore.osKeychain`, for Node, Bun and Deno                 |
| `@namera-ai/sdk/browser`     | `Keystore.webCrypto`, for browsers                                                |
| `@namera-ai/sdk/decorators`  | `nameraActions()`, which adds Namera's functions to a viem client                 |
| `@namera-ai/sdk/otel`        | `Otel`, which sends Namera's spans to OpenTelemetry                               |

`accounts`, `keys` and `infra` hold the same modules as the root entry point. Import from them to make a dependency
explicit; the result is the same. Each module is also importable on its own, for example `@namera-ai/sdk/Session`.

The Effect API has a twin of every entry point but `decorators` and `otel`: `@namera-ai/sdk/effect`,
`@namera-ai/sdk/effect/accounts`, `@namera-ai/sdk/effect/keys`, `@namera-ai/sdk/effect/infra`,
`@namera-ai/sdk/effect/node` and `@namera-ai/sdk/effect/browser`. `Otel.layer` from `@namera-ai/sdk/otel` serves
Effect programs.

The root and the Node entry point both export a module named `Keystore`. Rename one when you need both:

```ts
// keystore.ts
import { Keystore } from "@namera-ai/sdk"
import { Keystore as NodeKeystore } from "@namera-ai/sdk/node"

const store = NodeKeystore.file({ path: "./keys", password: process.env.KEYS_PASSWORD as string })
const key = await Keystore.create(store, { curve: "secp256k1", label: "agent-1" })

console.log(key.curve)
```

```text
secp256k1
```

## Troubleshooting

### A browser bundle fails on `node:fs/promises`

The bundle imports `@namera-ai/sdk/node`, which uses Node's file system. Import key stores for browsers from
`@namera-ai/sdk/browser`.

### Types of `@namera-ai/sdk/effect` are not found

Your `moduleResolution` is `node` or `classic`, which ignore the `exports` map. Set it to `bundler`, `node16` or
`nodenext`.

## Next steps

- [Quickstart](./quickstart.md): a session, a grant and an agent's first operation on Base Sepolia.
- [How Namera works](./how-namera-works.md): the system end to end.
- [The Effect API](./the-effect-api.md): the same SDK with typed errors.
