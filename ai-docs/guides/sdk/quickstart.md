# Quickstart

Build a Kernel smart account, define a session with USDC and gas limits, sign a Namera grant and send an AI agent's first ERC-4337 operation on Base Sepolia.

In this tutorial you give an agent a session key that may send at most 25 USDC per transfer, to one merchant, up to
100 USDC a day. You play both sides: the **owner**, who signs the grant, and the **agent**, which uses it. Everything
runs on Base Sepolia.

You need Node 22.19 or later, a [Pimlico](https://dashboard.pimlico.io) API key for the bundler, and access to a Base
Sepolia faucet for test ETH and test USDC.

## Set up the project

Create a folder with a `package.json` that marks it as an ES module.

```json
{
  "private": true,
  "type": "module"
}
```

Install the SDK and its peers.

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

Generate a key for the owner and one for the agent, and add your Pimlico key.

```ts
// keys.ts
import { generatePrivateKey } from "viem/accounts"

console.log(`OWNER_KEY=${generatePrivateKey()}`)
console.log(`AGENT_KEY=${generatePrivateKey()}`)
```

```sh
node keys.ts > .env
echo "PIMLICO_API_KEY=pim_your_api_key" >> .env
```

The command prints nothing. `.env` now holds `OWNER_KEY`, `AGENT_KEY` and `PIMLICO_API_KEY`. Node 22.19 runs
TypeScript files directly, so there is no build step.

## Build the owner's account

The **account** is a Kernel 3.3 smart account controlled by the owner's key. `KernelAccount.from` computes its
address offline. The account is deployed later, by the agent's first operation.

```ts
// account.ts
import { KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import type { Hex } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const client = createPublicClient({ chain: baseSepolia, transport: http() })

const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)

export const account = await KernelAccount.from({ client, owner })
```

Print the address, so you can fund it.

```ts
// address.ts
import { account } from "./account.ts"

console.log(account.address)
console.log(account.namera)
```

```sh
node --env-file=.env address.ts
```

```text
0x2cda6f1Ed96D71bc6e0F71f44d70b9923E1B6dcc
{ type: 'kernel', version: '3.3', entryPoint: '0.7', eip7702: false }
```

Your address is different: it depends on the owner's key. Send it 0.01 test ETH for gas and 50 test USDC from Base
Sepolia faucets. Without a paymaster, the account pays for its own operations.

## Define the session

A **session** is the agent's session key, a time window and a list of policies. This one allows USDC transfers of
at most 25 USDC to one merchant, 100 USDC a day in total, 20 operations an hour, and 0.01 ETH of gas a day.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther, parseUnits } from "viem"
import type { Hex } from "viem"
import { privateKeyToAccount } from "viem/accounts"

export const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
export const MERCHANT = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

// In production the agent sends you this address; only the agent holds its key.
const agentAddress = privateKeyToAccount(process.env.AGENT_KEY as Hex).address

export const session = Session.from({
  signer: SessionKey.ecdsa(agentAddress),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: [MERCHANT], amount: { lte: parseUnits("25", 6) } }),
    Policy.spend({ token: USDC, amount: parseUnits("100", 6), period: "day" }),
    Policy.rateLimit({ count: 20, period: "hour" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})
```

Check the session and read it back in plain language, as an owner would see it before signing.

```ts
// describe.ts
import { Session } from "@namera-ai/sdk"

import { session, USDC } from "./session.ts"

console.log(Session.validate(session))
console.log(Session.describe(session, { tokens: { [USDC]: { symbol: "USDC", decimals: 6 } } }))
```

```sh
node --env-file=.env describe.ts
```

```text
{ ok: true, problems: [], warnings: [] }
[
  'Signed by the session key 0x6D10FE7E10F81A2d87c4209024d720d5F1d0269A.',
  'Valid from now until 2026-12-14T10:45:55.000Z.',
  'May spend at most 100 USDC per day (UTC), transfers and approvals counted.',
  'May transfer USDC (0x036CbD53842c5426634e7929541eC2318f3dCF7e), where to is 0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65 and amount is at most 25 USDC.',
  'May send at most 20 operations per hour.',
  'May use at most 0.01 native of gas per day (UTC), sponsored operations included.'
]
```

The session is deny by default: the agent may make only the transfer the call policy allows. The gas limit is
required in every session, because the agent sets each operation's fees.

## Sign the grant

A **grant** is the session bound to the account by the owner's signature. `Grant.create` checks the session, reads
the chain, and has the owner sign. Nothing is sent on chain.

```ts
// grant.ts
import { Grant } from "@namera-ai/sdk"
import { writeFileSync } from "node:fs"

import { account } from "./account.ts"
import { session } from "./session.ts"

const grant = await Grant.create({ account, session })
const token = Grant.serialize(grant, { format: "token" })

writeFileSync("grant.txt", token)

console.log(grant.chains.map((chain) => chain.chain))
console.log(token.slice(0, 16))
```

```sh
node --env-file=.env grant.ts
```

```text
[ 'eip155:84532' ]
nmr1_H3siYWNjb3V
```

The token in `grant.txt` is what you hand to the agent. It holds the session, the agent's public address and the
owner's signature, never a private key.

## Send the agent's first operation

The agent parses the token and turns the grant into a viem smart account at the owner's address, signed by its
session key. Then it sends a 10 USDC transfer through Pimlico.

```ts
// agent.ts
import { Bundler, Grant } from "@namera-ai/sdk"
import { readFileSync } from "node:fs"
import { createPublicClient, erc20Abi, http, parseUnits } from "viem"
import type { Hex } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const MERCHANT = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const sessionKey = privateKeyToAccount(process.env.AGENT_KEY as Hex)
const grant = Grant.parse(readFileSync("grant.txt", "utf8"))

const agent = await Grant.toAccount(client, { grant, signer: sessionKey })
const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const hash = await bundler.sendUserOperation({
  calls: [{ to: USDC, abi: erc20Abi, functionName: "transfer", args: [MERCHANT, parseUnits("10", 6)] }]
})
const receipt = await bundler.waitForUserOperationReceipt({ hash })

console.log(agent.address)
console.log(receipt.success)
console.log(await Grant.isEnabled(client, { grant }))
```

```sh
node --env-file=.env agent.ts
```

```text
0x2cda6f1Ed96D71bc6e0F71f44d70b9923E1B6dcc
true
true
```

The agent's address is the owner's account address. This first **operation** deployed the account, enabled the
session on Base Sepolia and made the transfer, all in one user operation. Later operations use the enabled session.

## Read the result

Anyone can read a grant's status without a key. The spend limit now shows the 10 USDC the agent sent.

```ts
// status.ts
import { Grant } from "@namera-ai/sdk"
import { readFileSync } from "node:fs"
import { createPublicClient, http } from "viem"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const grant = Grant.parse(readFileSync("grant.txt", "utf8"))

const status = await Grant.getStatus(client, { grant })

console.log(status.state)
console.log(status.limits[0])
```

```sh
node status.ts
```

```text
active
{
  kind: 'spend',
  token: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
  budget: 100000000n,
  used: 10000000n,
  remaining: 90000000n,
  period: 86400,
  resetsAt: 1796688000
}
```

Amounts are in USDC's base units (6 decimals), so 90000000n is 90 USDC. `resetsAt` is the next UTC midnight, in
seconds.

## Watch the session refuse a call

Ask the agent for a 30 USDC transfer, over the 25 USDC the session allows per transfer.

```ts
// refused.ts
import { Bundler, Grant, PolicyViolationError } from "@namera-ai/sdk"
import { readFileSync } from "node:fs"
import { createPublicClient, erc20Abi, http, parseUnits } from "viem"
import type { Hex } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const MERCHANT = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const sessionKey = privateKeyToAccount(process.env.AGENT_KEY as Hex)
const grant = Grant.parse(readFileSync("grant.txt", "utf8"))

const agent = await Grant.toAccount(client, { grant, signer: sessionKey })
const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

try {
  await bundler.sendUserOperation({
    calls: [{ to: USDC, abi: erc20Abi, functionName: "transfer", args: [MERCHANT, parseUnits("30", 6)] }]
  })
} catch (error) {
  if (!PolicyViolationError.isPolicyViolationError(error)) throw error
  console.log(error.reason._tag)
  console.log(error.message)
}
```

```sh
node --env-file=.env refused.ts
```

```text
ArgumentRejected
Call 0 (0xa9059cbb on 0x036CbD53842c5426634e7929541eC2318f3dCF7e) breaks the session's conditions on its arguments
```

The SDK checks every operation against the session's policies before the session key signs, so nothing was sent.
The check is a convenience: if the agent skipped it, the contracts on chain would refuse the operation anyway.

## What you built

The owner signed once, off chain. The agent's first operation deployed the account and enabled the session, and
the session's policies now bind every operation the agent sends from that account on Base Sepolia.

- [How Namera works](./how-namera-works.md) The whole system, from the owner's signature to enforcement on chain.
- [Define a session](./define-a-session.md) Choose the policies for your own agent.
- [Revoke a grant](./revoke-a-grant.md) End an agent's access on chain.
- [Handle errors](./handle-errors.md) React to refusals and failures in your agent.
