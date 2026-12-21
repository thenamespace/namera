# Accounts

The account is a Kernel 3.3 smart account. `KernelAccount.from` computes its address offline; the first operation
deploys it. An existing EOA can keep its address by delegating to Kernel with EIP-7702.

## Guides

- [Create an account](../../guides/sdk/create-an-account.md) Build a Kernel 3.3 smart account for Namera with KernelAccount.from, owned by a key or passkeys, read its counterfactual address, or connect to one.
- [Use an EOA with EIP-7702](../../guides/sdk/use-an-eoa-with-eip-7702.md) Turn an existing EOA into a Kernel 3.3 smart account at its own address with EIP-7702 and KernelAccount.fromEip7702, and know what changes for Namera sessions.
- [Add a passkey owner](../../guides/sdk/add-a-passkey-owner.md) Add a passkey as an owner of a Namera Kernel smart account with SmartAccount.addOwnerValidator or addOwner, then sign operations with WebAuthnValidator.
- [Manage owners](../../guides/sdk/manage-owners.md) Read a Namera Kernel smart account's owners with SmartAccount.getOwners, then add, remove or replace an owner and set how many passkeys must sign.
- [Install Smart Sessions](../../guides/sdk/install-smart-sessions.md) Check whether a Kernel smart account has the ERC-7579 Smart Sessions module with SmartAccount.isSessionsInstalled, and install it with SessionHook.
