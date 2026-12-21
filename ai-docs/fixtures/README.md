# Snippet fixtures

The files a guide's code blocks import without defining on the same page, as the guides that do define them write
them (`account.ts` from [create an account](../guides/sdk/create-an-account.md), `agent.ts` from
[act as the agent](../guides/sdk/act-as-the-agent.md), and so on). `pnpm docs:snippets` adds each one to a page that
imports it without defining it, so every block type-checks on its own page.
