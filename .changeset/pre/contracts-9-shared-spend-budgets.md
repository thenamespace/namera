---
"@namera-ai/contracts": patch
---

`SpendPolicy` and `ValuePolicy` take an optional usage key, as `RateLimitPolicy` and `GasPolicy` do: every session of
an account configured with the same key shares the spending, each checking it against its own limits, so a renewed,
rotated or second agent doesn't get a fresh budget.

- `SpendPolicy`: `initData` is `abi.encode(Limit[])` or `abi.encode(Limit[], bytes32 usageKey)` (a non-zero key and
  at least one limit), held to their exact lengths. `usageOfKey(usageKey, multiplexer, account, tag, period, time)`
  reads the shared spending of a token (`tag` is the token's address as a word).
- `ValuePolicy`: `abi.encode(uint256 amount, uint256 period)` or `abi.encode(uint256 amount, uint256 period, bytes32
  usageKey)`; any other length is refused.
- Both have new bytecode, so new addresses, deployed and recorded on Base, Sepolia, Base Sepolia, Arbitrum Sepolia and
  OP Sepolia: `SpendPolicy` `0x22f3bdaB649723bA20Ed5ecfFC758A64644Fa567`, `ValuePolicy`
  `0xeb186EFBE61F3258d823C20C0A45CB7Fd0e59a28`. Sessions made with the earlier addresses need re-creating.
  `RateLimitPolicy`, `GasPolicy` and the other contracts are unchanged and keep their addresses.
