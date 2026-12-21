# Paymaster

Paymasters as viem paymasters: each helper returns getPaymasterStubData and getPaymasterData for the paymaster option of viem's createBundlerClient.

**Details**

Every paymaster here is ERC-7677 except Circle's, which has no API. The helpers:

- send stub requests with zeroed gas fields, as some paymasters require;
- give a stub without paymaster verification gas 150k, since some bundlers don't estimate it (Candide's);
- never change a field after `pm_getPaymasterData` signs it: the operation keeps the gas limits the paymaster
  signed over, estimated by the bundler that will send it;
- keep API keys out of every error, and turn the vendors' refusals into `PaymasterError`.

Not every paymaster works with every bundler: `Compat.check` knows which, and the `Bundler.*` helpers refuse
combinations that can't work before signing. `vendor` names the paymaster for `Compat.check`.

```ts
import { Paymaster } from "@namera-ai/sdk"
```

## Models

### Paymaster

`Since 2.0.0` `Experimental`

A viem paymaster, for the `paymaster` option of `createBundlerClient`, with its vendor for `Compat.check`.

```ts
export type Paymaster = internal.Paymaster
```

### Vendor

`Since 2.0.0` `Experimental`

The paymaster vendors Namera knows, and `erc7677` for `Paymaster.erc7677`.

```ts
export type Vendor = PaymasterVendor
```

### Settings

`Since 2.0.0` `Experimental`

The settings every helper takes besides the vendor's credentials.

```ts
export interface Settings {
  readonly http?: HttpTransportConfig | undefined
}
```

## Constructors

### pimlico

`Since 2.0.0` `Experimental`

Pimlico's sponsorship paymaster, with a sponsorship policy or the API key's default.

**Gotchas**

Pimlico's paymaster contract only accepts operations from Pimlico's and ZeroDev's bundlers
(`PAYMASTER_BUNDLER_BOUND`); others fail with `BundlerNotAllowed`.

```ts
export declare const pimlico: (options: pimlico.Options) => Paymaster
```

```ts
import { Bundler, Compat, Paymaster } from "@namera-ai/sdk"

const paymaster = Paymaster.pimlico({ apiKey: "pim_test", policyId: "sp_test" })
paymaster.vendor // => "pimlico"
Compat.check({ bundler: Bundler.pimlico({ apiKey: "pim_test" }), paymaster, chainId: 84532 }).ok // => true
// createBundlerClient({ account, client, ...Bundler.pimlico({ apiKey }), paymaster })
```

#### `pimlico.Options`

Pimlico's API key, and the sponsorship policy.

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `apiKey` | `string` |  |
| `policyId?` | `string \| undefined` |  |

### pimlicoErc20

`Since 2.0.0` `Experimental`

Pimlico's ERC-20 paymaster: the account pays gas in `token`.

**Gotchas**

The account must have approved the paymaster for the token: batch an `approve` with the operation's calls (the
paymaster's address is in the stub's `paymaster`). Only Pimlico's and ZeroDev's bundlers
(`PAYMASTER_BUNDLER_BOUND`).

```ts
export declare const pimlicoErc20: (options: pimlicoErc20.Options) => Paymaster
```

#### `pimlicoErc20.Options`

Pimlico's API key, and the token's address.

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `apiKey` | `string` |  |
| `token` | `` `0x${string}` `` |  |

### alchemy

`Since 2.0.0` `Experimental`

Alchemy's Gas Manager (an onchain paymaster policy), which works with any bundler except Candide's on Base Sepolia
(`PAYMASTER_BUNDLER_BOUND`).

```ts
export declare const alchemy: (options: alchemy.Options) => Paymaster
```

#### `alchemy.Options`

Alchemy's API key, and the Gas Manager policy.

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `apiKey` | `string` |  |
| `policyId` | `string` |  |

### candide

`Since 2.0.0` `Experimental`

Candide's sponsorship paymaster, which works with any bundler.

**Details**

Candide's paymaster refuses operations below a minimum call gas it computes per operation, which other bundlers'
estimates go under: the helper raises the call gas limit to 30k before Candide signs, and to the minimum Candide
names when it still refuses.

```ts
export declare const candide: (options: candide.Options) => Paymaster
```

#### `candide.Options`

Candide's API key (without one, its public endpoint), and the sponsorship policy (one per chain).

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `apiKey?` | `string \| undefined` |  |
| `policyId` | `string` |  |

### zerodev

`Since 2.0.0` `Experimental`

ZeroDev's sponsorship paymaster.

**Gotchas**

It is Pimlico's paymaster contract, so it only works through Pimlico's and ZeroDev's bundlers
(`PAYMASTER_BUNDLER_BOUND`).

```ts
export declare const zerodev: (options: zerodev.Options) => Paymaster
```

#### `zerodev.Options`

ZeroDev's project id.

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `projectId` | `string` |  |

### etherspot

`Since 2.0.0` `Experimental`

Etherspot's Arka paymaster in verifying mode, which works with any bundler for the owner's operations. It refuses
agents' operations (`PAYMASTER_AGENT_UNSUPPORTED`).

```ts
export declare const etherspot: (options: etherspot.Options) => Paymaster
```

#### `etherspot.Options`

Arka's API key, and the sponsorship policy (without one, the key's default).

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `apiKey` | `string` |  |
| `policyId?` | `string \| undefined` |  |

### circle

`Since 2.0.0` `Experimental`

Circle's USDC paymaster: the account pays gas in USDC, with no API and no key, through any bundler.

**Details**

The account signs an EIP-2612 permit of USDC to Circle's paymaster, sent as its `paymasterData`
(`uint8 0 ‖ USDC ‖ amount ‖ signature`): `maxAmount` for the stub the bundler simulates, then the operation's
worst-case cost (priced at 20,000 USDC per ether) plus 20%, at most `maxAmount`, for the operation sent. The
paymaster takes the real cost and refunds the rest. Paymaster gas is 300k for verification (`verificationGasLimit`)
and 50k for postOp.

The account signs through `signTypedData`: an owner account as its owner; an agent's account (`Grant.toAccount`)
with the session key, which needs the session to allow the permit (`Policy.signTypedData` for USDC's `Permit` with
Circle's paymaster as spender and `value` at least `maxAmount`; `Compat.check` reports
`SESSION_PERMIT_REQUIRED` without it). An agent's account must be deployed first, since session signatures need
the session enabled.

Circle's EntryPoint 0.7 paymaster is on Base Sepolia (tested live), Sepolia, Arbitrum Sepolia and Base.

**Gotchas**

viem gives a paymaster no account, so the `Bundler.*` helpers record it when they prepare an operation: use one,
or pass `account`.

The verification gas covers the permit's signature check, an ERC-1271 check through the session for an agent:
measured at 120k for an owner and 181k–218k for agents, so the default 300k leaves room, and a session with a
heavier check (an AA33 refusal) sets a higher `verificationGasLimit`. Unused verification gas isn't charged
(EntryPoint 0.7 penalises only unused call and postOp gas), but it counts in the operation's prefund, the permit's
amount and `Policy.gas`'s worst case.

```ts
export declare const circle: (options: circle.Options) => Paymaster
```

#### `circle.Options`

The token (USDC), the most it permits per operation in its smallest unit (default 1 USDC), the paymaster's
verification gas limit (default 300,000), and the account to sign with when the bundler client isn't configured
by a `Bundler.*` helper.

| Name | Type | Description |
| --- | --- | --- |
| `token` | `"USDC"` |  |
| `maxAmount?` | `bigint \| undefined` |  |
| `verificationGasLimit?` | `bigint \| undefined` |  |
| `account?` | `SmartAccount \| undefined` |  |

### erc7677

`Since 2.0.0` `Experimental`

Any ERC-7677 paymaster, by URL, with the context its methods take.

```ts
export declare const erc7677: (options: erc7677.Options) => Paymaster
```

#### `erc7677.Options`

The paymaster's URL, and its context (a sponsorship policy, a token, …).

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `url` | `string` |  |
| `context?` | `unknown` |  |
