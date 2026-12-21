# Integrations

The Promise API (`@namera-ai/sdk`) fits viem and wagmi code. The Effect API (`@namera-ai/sdk/effect`) has the same
modules with typed errors in the error channel. A grant can also act as an EIP-1193 provider for libraries that expect
a wallet.

## Guides

- [Use with viem actions](../../guides/sdk/use-with-viem-actions.md) Extend a viem client with Namera's nameraActions decorator to call grant and smart account functions as client.namera.*, owner operations included.
- [Use as an EIP-1193 provider](../../guides/sdk/use-as-an-eip-1193-provider.md) Wrap an AI agent's Namera account in an EIP-1193 provider with Grant.toProvider, and send EIP-5792 batches with wallet_sendCalls from wallet tools.
- [Use with wagmi](../../guides/sdk/use-with-wagmi.md) Connect wagmi to an AI agent's Namera account with a small connector over Grant.toProvider, then send EIP-5792 batches with wagmi's sendCalls on Base Sepolia.
- [The Effect API](../../guides/sdk/the-effect-api.md) The Namera SDK's Effect API, @namera-ai/sdk/effect: the same modules as the Promise API with typed errors and Keystore layers, and when to choose it.
- [Trace with OpenTelemetry](../../guides/sdk/trace-with-opentelemetry.md) Send the Namera SDK's spans, such as Namera.Grant.create, to your OpenTelemetry tracer with @namera-ai/sdk/otel, from the Promise API or the Effect API.
