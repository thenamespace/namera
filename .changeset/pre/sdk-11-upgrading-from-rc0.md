---
"@namera-ai/sdk": patch
---

**Upgrading from 2.0.0-rc.0.** The session contracts were redeployed at new addresses (see `@namera-ai/contracts`), so
nothing made for the rc.0 contracts carries over. Upgrade `@namera-ai/sdk` and `@namera-ai/contracts` together, then:

- **Re-create every grant** with `Grant.create`. `Grant.parse` and `Grant.toAccount` recognise an rc.0 grant with an
  ECDSA session key by its id and refuse it, before any request, with `GrantError` `Malformed`, the new
  `recreate: true` and a hint to create a new grant. An rc.0 grant with a **passkey** session key can't be told apart
  (that encoding didn't change): it still names the rc.0 contracts and won't work with this SDK, so re-create it by hand.
- **Grants stay `version: 1`** through the release candidates; `isGrant`, `Grant.parse` and `Grant.toAccount` read and
  write version 1.
- **New counterfactual addresses.** Kernel's `initData` installs Smart Sessions, so `KernelAccount.from` computes a
  different address for the same owner and `index` than rc.0 did. An account that rc.0 deployed keeps its address:
  pass it as `address`.
- **Accounts that rc.0 deployed have rc.0's Smart Sessions installed**, and SessionHook refuses to bind a second Smart
  Sessions module (`InvalidInstall`), so `SmartAccount.installSessions` fails on them. The owner first uninstalls
  rc.0's modules in the same operation, which also ends every rc.0 session on the account:

  ```ts
  import { SessionHook } from "@namera-ai/contracts"
  import { SmartAccount } from "@namera-ai/sdk"
  import { encodeFunctionData, parseAbi } from "viem"

  const kernel = parseAbi(["function uninstallModule(uint256 moduleType, address module, bytes deInitData)"])
  const uninstall = (moduleType: bigint, module: `0x${string}`) => ({
    to: account.address,
    data: encodeFunctionData({ abi: kernel, functionName: "uninstallModule", args: [moduleType, module, "0x"] })
  })

  await bundler.sendUserOperation({
    calls: [
      uninstall(1n, "0x26e62071c25F003BA503898e0d716Cd98CEF6e80"), // rc.0's SmartSession (validator)
      uninstall(4n, SessionHook.v1.address), // SessionHook (hook), unchanged address
      ...SmartAccount.installSessionsCalls(account)
    ]
  })
  ```

- **New limits:** up to 115 ECDSA session signers (69 before); an agent's first operation over ERC-7562's 8,192 bytes
  is refused with `GrantError` `EnableTooLarge` (enable it from the owner first, `Grant.install`); `Session.validate`
  reports `CONFIG_TOO_LARGE` past the new `ArgPolicy` and `SpendPolicy` limits; a `Policy.rateLimit` or `Policy.gas`
  budget above 2^207 − 1 counts as 2^207 − 1.
- **New options:** `usageKey` on `Policy.rateLimit` and `Policy.gas`, `verificationGasLimit` on `Paymaster.circle`
  (now 300,000 by default), and `Grant.lanes`, `Grant.laneNonceKey` and `Grant.laneOf`.
