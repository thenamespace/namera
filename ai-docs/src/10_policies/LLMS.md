# Policy catalog

One page per policy. Each names its builder (`Policy.*`), when to use it, its options and how the contract enforces
it on chain.

## Guides

- [Call anything](../../guides/policies/any-call.md) Any contract except your account's own machinery. Limits still apply.
- [Approval cap](../../guides/policies/approvals.md) Holds every approval to listed spenders and a maximum amount.
- [Call by selector](../../guides/policies/call.md) A function by its 4-byte selector, with any arguments.
- [Your own policy](../../guides/policies/custom.md) Plug in any Smart Sessions policy contract for a rule of your own.
- [Approve a spender](../../guides/policies/erc20-approve.md) Approve one token to the spenders and amounts you allow.
- [Pay with tokens](../../guides/policies/erc20-transfer.md) Send one ERC-20 token to the recipients and amounts you allow.
- [Execution checks](../../guides/policies/execution.md) Your contract checks the account before and after each operation.
- [Call one function](../../guides/policies/function.md) One function of one contract, with rules on its arguments.
- [Gas limit](../../guides/policies/gas.md) What the agent may spend on gas per period. Every session needs one.
- [Send ETH](../../guides/policies/native-transfer.md) Send native currency to the addresses you list, up to a cap.
- [Rate limit](../../guides/policies/rate-limit.md) How many operations the agent may send per period.
- [Sign typed data](../../guides/policies/sign-typed-data.md) Sign one kind of EIP-712 message for one app, with rules on its fields.
- [Spending limit](../../guides/policies/spend.md) How much of a token the agent may spend per day, week or ever.
- [Native spending limit](../../guides/policies/value.md) How much ETH the agent may send per period, across all calls.
