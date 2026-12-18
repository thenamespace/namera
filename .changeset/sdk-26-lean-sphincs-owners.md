---
"@namera-ai/sdk": patch
---

Post-quantum owners: `LeanSphincs` generates, signs with and verifies leanSPHINCS keys (pure TypeScript, byte for byte
the `ethereum/lean-sphincs` specification's standard profile), and its owners (`toOwner`, `fromKeystore`) own Kernel
accounts through `LeanSphincsValidator` in `KernelAccount.from`, `SmartAccount.fromAddress`, `getOwners`,
`replaceOwner` and `addOwnerValidator`. Keystores hold `lean-sphincs` keys.
