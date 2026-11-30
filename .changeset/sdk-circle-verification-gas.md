---
"@namera-ai/sdk": patch
---

`Paymaster.circle` asks for 300,000 paymaster verification gas instead of 200,000, and takes `verificationGasLimit` to
change it. Circle's check of an agent's permit (an ERC-1271 check through the session) measured 181,000 to 218,000 gas,
so agents' operations could fail with AA33. Unused verification gas isn't charged (EntryPoint 0.7 penalises only
unused call and postOp gas); it raises the operation's prefund, the permitted USDC (refunded) and `Policy.gas`'s
worst-case count by 100,000 × `maxFeePerGas`. Downstream overrides of the paymaster's gas after building it can go.
