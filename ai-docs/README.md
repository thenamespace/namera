# Namera AI docs

The docs for coding agents that ship in `@namera-ai/sdk` as `AGENTS.md`, `CLAUDE.md` and `ai-docs/`. Start with
[the root guide](../LLMS.md).

## What is written by hand

- `src/index.md`: the introduction and the rules every integration follows. It becomes the top of `LLMS.md`.
- `src/NN_<section>/index.md`: a section's title, description and overview. `guides` names the sidebar group of
  `apps/web/content/docs/sdk/meta.json` whose pages the section lists, or `policies` for the policy catalog. Every
  group needs a section.
- `src/NN_<section>/NN_<name>.ts`: examples. Start each with a JSDoc whose first line is `@title`, then explain when
  someone would use it. Files starting with `0` appear inline in the section's `LLMS.md`; `10_` and above are linked.
- `fixtures/`: the files a guide's code blocks import from another page, such as `./account.ts`.

## What is generated

`pnpm ai-docgen` writes these. Don't edit them.

- `guides/sdk/` and `guides/policies/`: the web docs' MDX as Markdown. Edit the MDX in `apps/web/content` instead.
- `reference/`: the API reference, from the SDK's TSDoc.
- `src/NN_<section>/LLMS.md` and the root `LLMS.md`.

The SDK's build copies everything into the package (`ai-docgen --pack`).

## Checking

Run `pnpm ai-docgen` after changing the web docs, the SDK's TSDoc or anything under `src/`. Then run
`pnpm docs:snippets`, which type-checks the examples and every TypeScript block of the guides and the skill. CI runs
`pnpm ai-docgen --check` and `pnpm docs:snippets`.
