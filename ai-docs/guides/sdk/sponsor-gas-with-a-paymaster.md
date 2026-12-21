# Sponsor gas with a paymaster

Sponsor an AI agent's gas with an ERC-7677 paymaster, or let the smart account pay in USDC with Circle, using Namera's Paymaster helpers.

This guide sends the agent's operations with a paymaster on Base Sepolia, so the account holds no ETH for gas.

A **paymaster** pays an operation's gas, either from a sponsor's balance or in a token the account holds. Each
`Paymaster.*` helper returns a viem paymaster for the `paymaster` option of `createBundlerClient`. The `Paymaster`
module is experimental, so its API can change in a minor release.

## Prerequisites

- A bundler set up as in [Choose a bundler](./choose-a-bundler.md), with `agent.ts` from that guide.
- An account with the paymaster vendor, and a sponsorship policy where the vendor uses one.
- The owner, to create a grant whose session is made with `sponsored: true`.

## Make the session sponsored

A session refuses every paymaster unless it is made with `sponsored: true`. The default is `false`.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther, parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

export const session = Session.from({
  signer: SessionKey.ecdsa(process.env.AGENT_ADDRESS as string),
  validUntil: Session.expiresIn({ days: 7 }),
  sponsored: true,
  policies: [
    Policy.erc20Transfer({ token: USDC, to: [merchant], amount: { lte: parseUnits("50", 6) } }),
    Policy.spend({ token: USDC, amount: parseUnits("200", 6), period: "day" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

Session.validate(session, { paymaster: "alchemy" }).ok // => true
```

`sponsored` is part of the session. Changing it takes a new grant, signed by the owner.

`Policy.gas` still applies to sponsored operations. It counts each one at its worst case, `maxFeePerGas` times every
gas limit, so the sponsor's spend is capped too. Every session needs a gas policy.

`Session.validate` with `paymaster` warns `SESSION_NOT_SPONSORED` for a session made without `sponsored: true`, before
the owner signs.

## Add the paymaster to the bundler client

Spread the bundler helper and pass the paymaster helper as `paymaster`.

```ts
// send.ts
import { Bundler, Paymaster } from "@namera-ai/sdk"
import { encodeFunctionData, erc20Abi, parseUnits } from "viem"
import { createBundlerClient } from "viem/account-abstraction"

import { agent, client } from "./agent.ts"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.alchemy({ apiKey: process.env.ALCHEMY_API_KEY as string }),
  paymaster: Paymaster.alchemy({
    apiKey: process.env.ALCHEMY_API_KEY as string,
    policyId: process.env.ALCHEMY_POLICY_ID as string
  })
})

const hash = await bundler.sendUserOperation({
  calls: [{
    to: USDC,
    data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("25", 6)] })
  }]
})
const receipt = await bundler.waitForUserOperationReceipt({ hash })
receipt.success // => true
```

The helper sends stub requests with zeroed gas fields, and never changes a field after the paymaster signs it.

The bundler helper's fee hook runs `Compat.check` with this paymaster. A paymaster that refuses this bundler, or this
agent, fails with `CompatError` before anything is signed.

## Pick a paymaster

Every helper speaks ERC-7677 except Circle's, which has no API.

| Helper                                          | Who pays                                | Works with                                 |
| ----------------------------------------------- | --------------------------------------- | ------------------------------------------ |
| `Paymaster.pimlico({ apiKey, policyId? })`      | A Pimlico sponsorship policy            | Pimlico's and ZeroDev's bundlers only      |
| `Paymaster.pimlicoErc20({ apiKey, token })`     | The account, in `token`                 | Pimlico's and ZeroDev's bundlers only      |
| `Paymaster.alchemy({ apiKey, policyId })`       | An Alchemy Gas Manager policy           | Any bundler, except Candide's on Base Sepolia |
| `Paymaster.candide({ apiKey?, policyId })`      | A Candide sponsorship policy            | Any bundler                                |
| `Paymaster.zerodev({ projectId })`              | A ZeroDev sponsorship                   | Pimlico's and ZeroDev's bundlers only      |
| `Paymaster.etherspot({ apiKey, policyId? })`    | An Etherspot Arka policy                | Any bundler, owner operations only         |
| `Paymaster.circle({ token: "USDC" })`           | The account, in USDC                    | Any bundler                                |
| `Paymaster.erc7677({ url, context? })`          | Any ERC-7677 paymaster                  | Not tested by Namera                       |

Circle's paymaster or Alchemy's Gas Manager is a good default, since both work with almost any bundler.

- **Pimlico and ZeroDev:** ZeroDev's sponsorship is Pimlico's paymaster contract. It reverts `BundlerNotAllowed` for
  any other bundler.
- **Pimlico's ERC-20 paymaster:** the account must approve the paymaster for the token. Batch an `approve` with the
  operation's calls, and allow it in the session.
- **Candide:** its `policyId` is one per chain. The helper raises the call gas limit to the minimum Candide asks for.
- **Etherspot's Arka:** it sponsors the owner's operations and refuses agents' (`PAYMASTER_AGENT_UNSUPPORTED`).

### Pay in USDC with Circle

`Paymaster.circle({ token: "USDC" })` has no API key. The account signs an EIP-2612 permit of USDC to Circle's
paymaster, which takes the operation's cost in USDC and refunds the rest.

For an agent, the session key signs that permit, so the session needs two things:

- `sponsored: true`.
- A `Policy.signTypedData` for USDC's `Permit`, with Circle's paymaster as `spender` and a `value` of at least
  `maxAmount` (1 USDC by default).

Without the permit policy, `Compat.check` reports `SESSION_PERMIT_REQUIRED`. The agent's account must also be deployed
first, since session signatures need the session enabled.

Circle's EntryPoint 0.7 paymaster works on Base, Base Sepolia and Arbitrum Sepolia. Its Sepolia paymaster is unfunded,
and OP Sepolia has none.

> **Use a Bundler helper with Circle's paymaster**
>
>   viem gives a paymaster no account, and Circle's permit needs one. The `Bundler.*` helpers record the account when
>   they prepare an operation. With another bundler client, pass `account` to `Paymaster.circle`.

## Options

Every ERC-7677 helper takes `http`, viem's HTTP transport options for the vendor's endpoint. `Paymaster.circle` takes
`maxAmount`, the most it permits per operation in USDC's smallest unit, and `verificationGasLimit` (default 300,000).

See the [`Paymaster` reference](../../reference/paymaster.md) for every helper's options.

## Troubleshooting

### `PolicyViolationError` with `PaymasterNotAllowed`

The session was made without `sponsored: true`, and Smart Sessions refuses any paymaster. Send without one, or ask the
owner for a new grant with `sponsored: true`.

### `CompatError` with `SESSION_NOT_SPONSORED`

The bundler helper found the same problem before signing. The fix is the same: a new grant whose session is sponsored.

### `PaymasterError` with `BundlerBound`

Pimlico's paymaster contract refused the bundler. Send through Pimlico's or ZeroDev's bundler, or use a paymaster that
works with any bundler.

### `PaymasterError` with `PolicyInactive`

The sponsorship policy isn't active, or doesn't cover this chain. Activate it for the chain in the vendor's dashboard.

### `PaymasterError` with `InsufficientBalance`

The sponsor's balance, or the account's token balance for a token paymaster, can't cover the operation. Fund the one
that pays.

### `BundlerError` with `AA33` from Circle's paymaster

The permit's signature check needed more verification gas than the default 300,000. Pass a higher
`verificationGasLimit` to `Paymaster.circle`.

## Next steps

- [Check compatibility](./check-compatibility.md)
- [Cap gas](./cap-gas.md)
- [Handle errors](./handle-errors.md)
