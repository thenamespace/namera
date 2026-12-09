---
"@namera-ai/sdk": patch
---

`Policy.spend({ token: "0x3600…0000" })` (Arc's USDC) also counts native USDC sent by the session, so one budget
covers both ways USDC moves on Arc; the check before signing counts it the same way. Spend limits count TIP-20
`transferWithMemo` and `transferFromWithMemo` (Tempo) like `transfer` and `transferFrom`. Needs the new `SpendPolicy`.
