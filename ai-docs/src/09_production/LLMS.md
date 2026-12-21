# Production

Before an agent acts on real funds, go through the security checklist, test the integration against a devnet, and
handle each error by its tag.

## Guides

- [Handle errors](../../guides/sdk/handle-errors.md) Catch Namera SDK errors with NameraError.decode, match them by tag in the Promise and Effect APIs, explain refused operations, and retry only when safe.
- [Test your integration](../../guides/sdk/test-against-a-devnet.md) Test a Namera integration at three levels: sessions offline with Session.validate, calls against a grant with Grant.check, and real operations on Base Sepolia.
- [Security checklist](../../guides/sdk/security-checklist.md) What to check before an AI agent gets a Namera grant on a smart account with real funds: least privilege, spend and gas limits, expiry, keys and revocation.
- [Supported chains](../../guides/sdk/supported-chains.md) The chains Namera's session contracts are deployed on today, from Base, Arbitrum and Polygon to Arc and Tempo, what differs on Arc and Tempo, and how to check.
