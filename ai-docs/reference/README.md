# API reference

One page per public module of `@namera-ai/sdk`, generated from its TSDoc. Each page lists the module's exports with their signatures and examples. For tasks that combine modules, start from the [getting started guide](../src/01_getting-started/LLMS.md).

## Core

- [`Session`](./session.md) from `@namera-ai/sdk`: Sessions: what an agent's session key may do, for how long, under which policies.
- [`Policy`](./policy.md) from `@namera-ai/sdk`: Policies: everything a session allows or limits.
- [`Grant`](./grant.md) from `@namera-ai/sdk`: Grants: the signed artifact that lets one agent use one session on one account, across one or more chains.
- [`GrantRequest`](./grant-request.md) from `@namera-ai/sdk`: Grant requests: an agent asks an owner for a session.

## Accounts

- [`KernelAccount`](./kernel-account.md) from `@namera-ai/sdk`: ZeroDev's Kernel 3.3 as a viem smart account, owned by one key with the ECDSA validator as root or by passkeys with Namera's WebAuthnValidator as root, and as an EIP-7702 delegation of the owner's own address.
- [`SmartAccount`](./smart-account.md) from `@namera-ai/sdk`: Smart accounts as viem builds them: build one from an implementation, connect to an existing one, detect what an address holds, install Smart Sessions, read and change its owners, and sign user operations on several chains with one passkey prompt.

## Keys

- [`SessionKey`](./session-key.md) from `@namera-ai/sdk`: Session keys: the agent's signer as a session sees it.
- [`Key`](./key.md) from `@namera-ai/sdk`: Keys as values: the public half of a key a Keystore holds, and its addresses on each chain namespace.
- [`Keystore`](./keystore.md) from `@namera-ai/sdk`: Key stores: where an agent's keys live and sign.
- [`Keystore`](./node-keystore.md) from `@namera-ai/sdk/node`: Key stores for Node (and Bun and Deno for files): an encrypted file per key, and the OS keychain.
- [`Keystore`](./browser-keystore.md) from `@namera-ai/sdk/browser`: Key stores for browsers: P-256 keys the browser holds, through WebCrypto and IndexedDB.

## Infrastructure

- [`Bundler`](./bundler.md) from `@namera-ai/sdk`: Bundlers as viem configuration: each helper returns the transport and the userOperation fee hook to spread into viem's createBundlerClient.
- [`Paymaster`](./paymaster.md) from `@namera-ai/sdk`: Paymasters as viem paymasters: each helper returns getPaymasterStubData and getPaymasterData for the paymaster option of viem's createBundlerClient.
- [`Compat`](./compat.md) from `@namera-ai/sdk`: Which accounts, bundlers and paymasters work together, from Namera's live tests: Compat.check for one combination, Compat.matrix for the whole table.

## Integrations

- [`NameraActions`](./namera-actions.md) from `@namera-ai/sdk/decorators`: The optional viem decorator: Namera's network functions under client.namera, bound to the client.
- [`Otel`](./otel.md) from `@namera-ai/sdk/otel`: The OpenTelemetry bridge: Namera's spans (Namera.Grant.create, Namera.SmartAccount.detect, …) on the app's OpenTelemetry tracer, nested under its active span.

## Errors

- [`ChainError`](./chain-error.md) from `@namera-ai/sdk`: Failures talking to a chain through the caller's client: the transport, the node's JSON-RPC error, a reverted call, or a timeout.
- [`GrantError`](./grant-error.md) from `@namera-ai/sdk`: Failures reading or checking a grant: input that isn't a grant, a version this SDK doesn't read, an owner signature that doesn't verify, a chain the grant doesn't cover, digests that don't match its session, an agent signer that isn't its session key, a policy to remove that the session doesn't have (or whose removal would widen it), or a session too large to enable in the agent's first operation.
- [`NameraError`](./namera-error.md) from `@namera-ai/sdk`: The union of every error Namera raises, and the checks shared by all of them.
- [`PolicyViolationError`](./policy-violation-error.md) from `@namera-ai/sdk`: Operations and signatures a grant's session would refuse, caught before signing: a call nothing allows, an argument a condition rejects, a spent budget, a signature no signing policy allows, or a session outside its window, not enabled or revoked.
- [`SerializationError`](./serialization-error.md) from `@namera-ai/sdk`: Failures reading a serialized Namera error (NameraError.fromJSON): input that isn't one, or a format version this SDK doesn't read.
- [`SessionError`](./session-error.md) from `@namera-ai/sdk`: Failures describing a session: the problems Session.from found in its input, or Session.validate's errors when a session is refused.
- [`AccountError`](./account-error.md) from `@namera-ai/sdk`: Failures building or using a smart account: an unsupported account, Smart Sessions missing, an owner that could not sign, invalid options, a chain the account doesn't match, or an owner change the account can't make.
- [`BundlerError`](./bundler-error.md) from `@namera-ai/sdk`: Failures from a bundler: it rejected the user operation (an EntryPoint AAxx code, decoded revert data), it doesn't support a method, or it dropped the operation before including it.
- [`CompatError`](./compat-error.md) from `@namera-ai/sdk`: Failures combining an account, a bundler and a paymaster that can't work together, refused before anything is signed.
- [`PaymasterError`](./paymaster-error.md) from `@namera-ai/sdk`: Failures from a paymaster: it rejected the user operation, its sponsorship policy isn't active, it (or the account paying it in tokens) lacks funds, or it only accepts operations from other bundlers.
- [`KeystoreError`](./keystore-error.md) from `@namera-ai/sdk`: Failures storing, reading or signing with keys, and using a key where its curve or chain is not supported.
- [`SessionKeyError`](./session-key-error.md) from `@namera-ai/sdk`: Failures describing a session key: an invalid signer address or passkey public key, no signers, more signers than the validator's config holds, a repeated signer, or a threshold outside 1 to the number of signers.
