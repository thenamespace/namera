# Infrastructure

Operations go through an ERC-4337 bundler. `Bundler.*` returns the transport options for viem's
`createBundlerClient` for each supported vendor, and `Paymaster.*` does the same for sponsorship. Use `Compat` to
check a pairing before relying on it.

## Guides

- [Choose a bundler](../../guides/sdk/choose-a-bundler.md) Pick an ERC-4337 bundler for a Namera AI agent, such as Pimlico, Alchemy, Candide or ZeroDev, and spread a Bundler helper into viem's createBundlerClient.
- [Sponsor gas with a paymaster](../../guides/sdk/sponsor-gas-with-a-paymaster.md) Sponsor an AI agent's gas with an ERC-7677 paymaster, or let the smart account pay in USDC with Circle, using Namera's Paymaster helpers.
- [Check compatibility](../../guides/sdk/check-compatibility.md) Check whether a smart account, an ERC-4337 bundler and a paymaster work together on a chain with Namera's Compat.check, and read the full Compat.matrix table.
