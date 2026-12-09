---
"@namera-ai/sdk": patch
---

Arc and Tempo, and the new launch chains:

- `Session.validate` with `chainId`, and every grant on its chains: on Arc `Policy.value` is refused
  (`NATIVE_IS_TOKEN`; `Policy.spend` of USDC counts native sends), with a warning for native sends without a USDC
  spend limit; on Tempo `Policy.value` and `Policy.nativeTransfer` are refused (`NATIVE_VALUE_UNSUPPORTED`), and no
  `Policy.gas` is required, since only the bundler pays there.
- Bundler helpers offer zero fees on Tempo and cap Arc's priority fee at 2 gwei instead of the vendor's `fast` quote.
  `Compat.check` refuses a paymaster on Tempo.
- Owner and agent accounts set Tempo's gas limits themselves (bundler estimates fail there), keeping any the caller
  sets.
- `Policy.erc20Transfer({ memo: true })` also allows TIP-20 `transferWithMemo` under the same conditions.
- `Session.describe({ chainId })` names native amounts in the chain's currency (USDC, USD, POL, AVAX, ETH).
- Alchemy's bundler and Gas Manager know Robinhood and Arc, mainnet and testnet.
