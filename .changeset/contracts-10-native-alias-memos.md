---
"@namera-ai/contracts": patch
---

`SpendPolicy` counts Arc's native USDC and Tempo's memo transfers:

- A limit gains `countNative` and `nativeShift`: with `countNative`, every call's native value counts against the
  limit as `ceil(value / 10^nativeShift)` units of its token. On Arc, USDC is one balance through the native currency
  (18 decimals) and the ERC-20 at `0x3600…0000` (6 decimals); a limit on that ERC-20 with `nativeShift` 12 is one
  budget for both. `nativeShift` is at most 30, and 0 without `countNative`. The `Limit` tuple is now `(address token,
  uint256 amount, uint256 period, bool countApprovals, bool countNative, uint8 nativeShift)`.
- TIP-20's `transferWithMemo` and `transferFromWithMemo` count like `transfer` and `transferFrom`.
- A batch whose amounts no budget can hold now fails the budget instead of reverting the check.
- New bytecode, so a new `SpendPolicy` address under the same `v1` label.
- A configuration without limits is refused (`InvalidLimit(0)`): an empty unkeyed limit list used to allow every
  spend.
