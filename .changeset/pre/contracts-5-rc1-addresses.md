---
"@namera-ai/contracts": patch
---

New contracts for 2.0.0-rc.1. `SmartSession`, `ECDSASessionValidator` and the seven packed policies changed bytecode, so
their CREATE2 addresses (`addressV1`) are new; they are deployed and recorded at the same address on Base, Sepolia,
Base Sepolia, Arbitrum Sepolia and OP Sepolia. Labels and versions stay `v1`.

| Contract                | 2.0.0-rc.1 address                           |
| ----------------------- | -------------------------------------------- |
| `SmartSession`          | `0x32651a86C9da0C494f6DE9F0A681c5f083f999f4` |
| `ECDSASessionValidator` | `0xd26719b4D7F8E6D9De598A70AE73e864C114ca72` |
| `AllowPolicy`           | `0xd2d2fb17d1893f632cBE0a41c2478029F7Cb1a5c` |
| `ArgPolicy`             | `0x5c12812bE8997f12572f6703Ddd9DE99823e6E6c` |
| `ApprovalPolicy`        | `0xCD61C853bA1CC646BE4081b1C2BaA4e52361275E` |
| `SpendPolicy`           | `0xCfdEA9DE48Bb0dF04558e96fCbBB04d4682f4CD5` |
| `ValuePolicy`           | `0x51A4B5AC72126f99e184C66d0FBF61c0f15738CF` |
| `RateLimitPolicy`       | `0x0d7D46FE986c05b19f541b3F1F633a2236aD261e` |
| `GasPolicy`             | `0x58FA6Ddd566d0BE633d7e1e9Cc716e96ffa3AD7d` |

`SessionHook`, `SignaturePolicy` and `WebAuthnValidator` are unchanged and keep their addresses. The 2.0.0-rc.0
contracts stay deployed, but this package no longer lists them: sessions enabled on them keep working there until the
account removes them (see `@namera-ai/sdk`'s notes for moving an account over).
