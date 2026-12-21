# Test your integration

Test a Namera integration at three levels: sessions offline with Session.validate, calls against a grant with Grant.check, and real operations on Base Sepolia.

This guide tests an integration at three levels: sessions with no chain, calls against a grant with `Grant.check`, and
real operations on Base Sepolia.

Namera's contracts are deployed on Base Sepolia, so it is the network to test on. The SDK's own chain tests run on
the [`devnet`](https://www.npmjs.com/package/devnet) package, with a setup module in the repository's tests that
deploys Namera's contracts; that module isn't published.

## Prerequisites

- A test runner. The examples use [Vitest](https://vitest.dev).
- For the chain tests: an owner account on Base Sepolia with testnet ETH and USDC, a grant, and a bundler API key. See
  [Create a grant](./create-a-grant.md).

## Test sessions without a chain

Building a session does no I/O, and neither do `Session.validate`, `Session.describe` and `Compat.check`. Test them as
plain functions.

```ts
// session.test.ts
import { Compat, Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther, parseUnits } from "viem"
import { baseSepolia } from "viem/chains"
import { describe, expect, it } from "vitest"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  sponsored: true,
  policies: [
    Policy.erc20Transfer({ token: USDC, to: [merchant], amount: { lte: parseUnits("50", 6) } }),
    Policy.spend({ token: USDC, amount: parseUnits("200", 6), period: "day" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

describe("the checkout session", () => {
  it("is valid", () => {
    const result = Session.validate(session)
    expect(result.problems).toEqual([])
  })

  it("works with the bundler and paymaster we ship", () => {
    const result = Compat.check({ account: { session }, bundler: "alchemy", paymaster: "alchemy", chainId: baseSepolia.id })
    expect(result.ok).toBe(true)
  })
})
```

`Session.validate` reports every problem and warning with a stable code. Assert on `problems` to fail the build, and on
`warnings` when you want to keep them at zero.

`Session.describe(session)` returns the session in plain language, one line per part. A snapshot of it catches a
policy that changed by accident.

## Dry-run calls with `Grant.check`

`Grant.check` checks calls against a grant's session without the session key. It reads the limits' usage from the
chain, and simulates the calls from the EntryPoint when the account is deployed.

```ts
// grant.test.ts
import { Grant } from "@namera-ai/sdk"
import { createPublicClient, encodeFunctionData, erc20Abi, http, parseUnits } from "viem"
import { baseSepolia } from "viem/chains"
import { describe, expect, it } from "vitest"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const grant = Grant.parse(process.env.GRANT_TOKEN)

const transfer = (amount: string) => ({
  to: USDC,
  data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits(amount, 6)] })
}) as const

describe("the checkout grant", () => {
  it("allows a 25 USDC payment", async () => {
    const result = await Grant.check(client, { grant, calls: [transfer("25")] })
    expect(result.ok).toBe(true)
  })

  it("refuses a 75 USDC payment", async () => {
    const result = await Grant.check(client, { grant, calls: [transfer("75")] })
    expect(result.violations.map((violation) => violation._tag)).toContain("ArgumentRejected")
  })
})
```

The tests assume the grant's session is the one from step 1: transfers of at most 50 USDC to `merchant`.

`ok` is `true` when no policy would refuse the calls and the simulation didn't revert. `violations` lists every
reason, as `PolicyViolationError` reasons.

`simulation` is `undefined` until the account is deployed. The agent's first operation deploys it.

`Grant.check` leaves some things to the chain. It doesn't charge a gas budget, since the operation's gas limits aren't
known yet, and custom and execution policies are decided on chain only.

## Run end to end on Base Sepolia

Send real operations from the agent, then read what they used with `Grant.getStatus`.

```ts
// e2e.test.ts
import { Bundler, Grant, NameraError, PolicyViolationError } from "@namera-ai/sdk"
import { createPublicClient, encodeFunctionData, erc20Abi, type Hex, http, parseUnits } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"
import { describe, expect, it } from "vitest"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const grant = Grant.parse(process.env.GRANT_TOKEN)
const agent = await Grant.toAccount(client, {
  grant,
  signer: privateKeyToAccount(process.env.SESSION_KEY as Hex)
})
const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const transfer = (amount: string) => ({
  to: USDC,
  data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits(amount, 6)] })
}) as const

describe("the agent on Base Sepolia", () => {
  it("pays 1 USDC and the spend limit counts it", async () => {
    const hash = await bundler.sendUserOperation({ calls: [transfer("1")] })
    const receipt = await bundler.waitForUserOperationReceipt({ hash })
    expect(receipt.success).toBe(true)

    const status = await Grant.getStatus(client, { grant })
    const spend = status.limits.find((limit) => limit.kind === "spend")
    expect(spend?.used).toBeGreaterThanOrEqual(parseUnits("1", 6))
  }, 60_000)

  it("refuses a payment over the cap before signing", async () => {
    const failure = await bundler.sendUserOperation({ calls: [transfer("75")] }).catch((error: unknown) => error)
    const error = NameraError.decode(failure)
    expect(PolicyViolationError.isPolicyViolationError(error)).toBe(true)
  })
})
```

The first operation on a chain enables the session, and deploys the account if needed. Give it a longer timeout than
your runner's default.

A refused operation costs nothing: the agent's account checks the policies before the session key signs, and nothing
is sent.

> **Test on the chain you ship to, with the same contracts**
>
>   Namera's contracts are at the same addresses on every deployed chain, and a session compiles to them the same way
>   on each. Only the addresses in its policies, such as USDC's, change between Base Sepolia and Base.

## Troubleshooting

### `GrantError` with `ChainNotCovered`

The grant wasn't signed for the client's chain. Create the grant with an account on Base Sepolia, or pass one account
per chain to `Grant.create`.

### `BundlerError` with `AA21`

The account can't pay for gas. Send it testnet ETH, or use a paymaster with a sponsored session. See
[Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md).

### A limit test passes alone and fails in a suite

Tests that share one grant share its budgets, so earlier tests use up what later ones expect. Give each suite its own
grant, or assert on `remaining` read at the start of the test.

## Next steps

- [Check calls before sending](./check-calls-before-sending.md)
- [Track a grant](./track-a-grant.md)
- [Security checklist](./security-checklist.md)
