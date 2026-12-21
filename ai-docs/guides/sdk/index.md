# Overview

Overview of the Namera TypeScript SDK: give an AI agent a session key for a Kernel 3.3 smart account, with policies enforced on chain, in Promise or Effect.

`@namera-ai/sdk` is a TypeScript library that gives an **agent** a **session key** for your smart account, accepted
only within limits you set. The owner signs once, off chain. The agent acts within the limits, and the account
enforces them on chain, whatever the agent's code does.

```mermaid
sequenceDiagram
  participant O as Owner
  participant A as Agent
  participant C as Account on chain
  O->>O: KernelAccount.from, Session.from
  O->>O: Grant.create (signs, sends nothing)
  O->>A: grant token
  A->>A: Grant.parse, Grant.toAccount
  A->>C: operation, through a bundler
  C->>C: Smart Sessions checks every policy
```

## The model

- An **account** is the owner's Kernel 3.3 smart account. Its **owner** is a key or one or more passkeys.
- A **session** is a session key, a time window and a list of **policies**. It is deny by default: the agent may make
  only the calls a policy allows.
- A **grant** is a session bound to the account by the owner's signature. It is plain data that you hand to the
  agent as a token or as JSON.
- The agent's first **operation** on a chain **enables** the session there. Every operation after that is checked
  against the session's policies on chain.
- The owner can **revoke** the grant at any time with one owner operation.

See [How Namera works](./how-namera-works.md) for the whole flow.

## What it runs on

The SDK supports one account: Kernel 3.3 on EntryPoint 0.7, deployed through its factory or on an EOA with EIP-7702.
See [Smart accounts](./smart-accounts.md).

Namera's contracts are deployed on these chains, at the same addresses on each:

| Chain            | Chain id   |
| ---------------- | ---------- |
| Base             | 8453       |
| Sepolia          | 11155111   |
| Base Sepolia     | 84532      |
| Arbitrum Sepolia | 421614     |
| OP Sepolia       | 11155420   |

The SDK builds on viem: every account it returns is a viem smart account, and bundlers and paymasters are viem
configuration. It runs on Node, Bun, Deno, Cloudflare Workers and browsers. See
[Installation](./installation.md) and [Supported chains](./supported-chains.md).

## Two APIs

The SDK has the same modules, names and options in two forms. The **Promise API** (`@namera-ai/sdk`) returns
promises and throws Namera's errors. The **Effect API** (`@namera-ai/sdk/effect`) returns an `Effect` whose error
channel lists the same errors by tag. Pick one per project; both create the same grants.

**Promise**

```ts
// grant.ts
import { Grant, KernelAccount, Policy, Session, SessionKey } from "@namera-ai/sdk"
import { createPublicClient, http, parseEther, parseUnits } from "viem"
import type { Hex } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)
const account = await KernelAccount.from({ client, owner })

const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({
      token: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
      to: ["0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"],
      amount: { lte: parseUnits("25", 6) }
    }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

const grant = await Grant.create({ account, session })

console.log(Grant.serialize(grant, { format: "token" }).slice(0, 5))
```

**Effect**

```ts
// grant.ts
import { Grant, KernelAccount, Policy, Session, SessionKey } from "@namera-ai/sdk/effect"
import { Effect } from "effect"
import { createPublicClient, http, parseEther, parseUnits } from "viem"
import type { Hex } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)

const program = Effect.gen(function*() {
  const account = yield* KernelAccount.from({ client, owner })
  const session = yield* Session.from({
    signer: yield* SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
    validUntil: yield* Session.expiresIn({ days: 7 }),
    policies: [
      Policy.erc20Transfer({
        token: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
        to: ["0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"],
        amount: { lte: parseUnits("25", 6) }
      }),
      Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
    ]
  })
  return yield* Grant.create({ account, session })
})

const grant = await Effect.runPromise(program)

console.log(Grant.serialize(grant, { format: "token" }).slice(0, 5))
```

```text
nmr1_
```

In the Effect API, functions that can fail or read the clock return an `Effect`, such as `Session.from` and
`SessionKey.ecdsa`. Functions that can't fail, such as the `Policy` builders, are the same values in both APIs. See
[The Effect API](./the-effect-api.md).

## Where to start

- [Quickstart](./quickstart.md) A session, a grant and the agent's first operation on Base Sepolia.
- [How Namera works](./how-namera-works.md) The system end to end, from the owner's signature to enforcement on chain.
- [Define a session](./define-a-session.md) Choose what an agent may call, spend and sign.
- [Create a grant](./create-a-grant.md) Have the owner sign a session and hand it to an agent.
- [Act as the agent](./act-as-the-agent.md) Send operations with a grant and a session key.
- [Security checklist](./security-checklist.md) What to check before an agent touches real funds.
