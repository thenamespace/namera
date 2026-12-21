# Bundler

Bundlers as viem configuration: each helper returns the transport and the userOperation fee hook to spread into viem's createBundlerClient.

**Details**

Each helper builds the vendor's endpoint for the client's chain, reads fees from the vendor's own method (the
submitting bundler's prices are the ones it accepts), applies the vendor's estimate quirks, and keeps API keys out
of every error. Its fee hook, which viem runs when preparing each operation, runs `Compat.check` on the account,
this bundler and the client's paymaster, and refuses a combination that can't work with `CompatError` before
anything is signed (opt out with `strict: false`). `vendor` names the bundler for `Compat.check`.

Namera's accounts use EntryPoint 0.7, which every helper's endpoint serves.

```ts
import { Bundler } from "@namera-ai/sdk"
```

## Models

### Bundler

`Since 2.0.0` `Experimental`

A bundler's viem configuration: spread it into `createBundlerClient`. `vendor` and `sponsorship` say which bundler
it is, for `Compat.check`.

```ts
export type Bundler = internal.Bundler
```

### Vendor

`Since 2.0.0` `Experimental`

The bundler vendors Namera knows, and `custom` for `Bundler.from`.

```ts
export type Vendor = BundlerVendor
```

### Sponsorship

`Since 2.0.0` `Experimental`

Sponsorship a bundler gives itself, without a paymaster: Alchemy's bundler sponsorship (`alchemy-bso`) and
ZeroDev's UltraRelay (`ultra-relay`).

```ts
export type Sponsorship = SponsorshipVendor
```

### Settings

`Since 2.0.0` `Experimental`

The settings every helper takes besides the vendor's credentials.

```ts
export interface Settings {
  readonly strict?: boolean | undefined
  readonly http?: HttpTransportConfig | undefined
}
```

## Constructors

### pimlico

`Since 2.0.0` `Experimental`

Pimlico's bundler. Fees come from `pimlico_getUserOperationGasPrice` (`fast`).

```ts
export declare const pimlico: (options: pimlico.Options) => Bundler
```

```ts
import { Bundler } from "@namera-ai/sdk"

const bundler = Bundler.pimlico({ apiKey: "pim_test" })
bundler.vendor // => "pimlico"
// createBundlerClient({ account, client, ...bundler })
```

#### `pimlico.Options`

Pimlico's API key.

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `apiKey` | `string` |  |

### alchemy

`Since 2.0.0` `Experimental`

Alchemy's bundler (Rundler). Fees are `rundler_maxPriorityFeePerGas` plus 30%, over twice the base fee.

**Details**

With `sponsorship: { policyId }`, Alchemy's bundler sponsors the operations itself (bundler sponsored operations):
no paymaster, zero fees and preVerificationGas, the policy in the `x-alchemy-policy-id` header. Alchemy's URLs
name the network, so the helper knows Ethereum, Base, Arbitrum, OP, Polygon and Avalanche and their testnets;
on another chain, use `Bundler.from` with Alchemy's URL.

```ts
export declare const alchemy: (options: alchemy.Options) => Bundler
```

#### `alchemy.Options`

Alchemy's API key, and the Gas Manager policy for bundler sponsorship.

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `apiKey` | `string` |  |
| `sponsorship?` | `{ readonly policyId: string } \| undefined` |  |

### candide

`Since 2.0.0` `Experimental`

Candide's bundler (Voltaire), keyed or through its public endpoint. Fees come from `voltaire_feesPerGas`.

**Details**

Candide estimates no paymaster gas, so the helper fills the paymaster fields its estimates leave out (the
operation's own, or 150k for verification) instead of sending none. Its estimates are also the tightest, so the
helper adds 5,000 verification gas: its bundler wants 2,000 spare, which an agent's operation didn't have.

```ts
export declare const candide: (options?: candide.Options) => Bundler
```

#### `candide.Options`

Candide's API key; without one, Candide's public endpoint.

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `apiKey?` | `string \| undefined` |  |

### zerodev

`Since 2.0.0` `Experimental`

ZeroDev's bundler. Fees come from `zd_getUserOperationGasPrice` (`fast`).

**Details**

With `sponsorship: "ultra-relay"`, ZeroDev's UltraRelay sponsors the operations itself: no paymaster and zero
fees.

```ts
export declare const zerodev: (options: zerodev.Options) => Bundler
```

#### `zerodev.Options`

ZeroDev's project id, and UltraRelay sponsorship.

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `projectId` | `string` |  |
| `sponsorship?` | `"ultra-relay" \| undefined` |  |

### etherspot

`Since 2.0.0` `Experimental`

Etherspot's bundler (Skandha). Fees come from `skandha_getGasPrice`.

**Gotchas**

Etherspot includes operations in about 95 s (132 s at worst, `SLOW_INCLUSION`): raise
`waitForUserOperationReceipt`'s timeout, and don't send the next operation on the same nonce lane before the
previous one is included. Its EntryPoint 0.7 endpoint rejects EIP-7702 authorizations (`EIP7702_UNSUPPORTED`):
delegate a 7702 account through another bundler first.

```ts
export declare const etherspot: (options: etherspot.Options) => Bundler
```

#### `etherspot.Options`

Etherspot's API key.

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `apiKey` | `string` |  |

### from

`Since 2.0.0` `Experimental`

Any bundler, by URL: the bundler's own estimates, and fees from the node behind the bundler client (its `client`),
doubled as viem does.

**Details**

Its vendor is `custom`: `Compat.check` can't tell which bundler it is, so rules that depend on the bundler are
warnings, not problems.

```ts
export declare const from: (options: from.Options) => Bundler
```

#### `from.Options`

The bundler's URL.

Extends `Settings`.

| Name | Type | Description |
| --- | --- | --- |
| `url` | `string` |  |
