# Build with a coding agent

Give Claude Code, Codex, Cursor or another coding agent the Namera docs that match your installed SDK: AGENTS.md in the package, the namera skill and llms.txt.

`@namera-ai/sdk` ships its docs for coding agents inside the package. An agent working in your project reads the
guides, API reference and source of the exact version you installed, without a network request.

## What the package includes

| Path                         | What it holds                                                          |
| ---------------------------- | ---------------------------------------------------------------------- |
| `AGENTS.md`, `CLAUDE.md`     | The rules for code that uses Namera and a map of the guides            |
| `ai-docs/guides/sdk/`        | Every SDK guide on this site, as Markdown                              |
| `ai-docs/guides/policies/`   | One page per policy                                                    |
| `ai-docs/reference/`         | The API reference, one page per module                                 |
| `ai-docs/src/`               | Each section's overview and type-checked examples                      |
| `src/`                       | The TypeScript source, with its TSDoc                                  |

## Point your agent at the docs

Add one line to your project's agent instructions (`AGENTS.md`, `CLAUDE.md` or your editor's rules file):

```md
When working with @namera-ai/sdk, read node_modules/@namera-ai/sdk/AGENTS.md first and follow its rules.
```

## Install the skill

The `namera` skill tells an agent where the installed docs are, which side of the integration a task is on, and
what not to do, such as widening a session to make a refused call pass. Install it with the
[skills CLI](https://github.com/vercel-labs/skills):

```sh
npx skills add thenamespace/namera
```

Or point your agent at [`skills/namera/SKILL.md`](https://github.com/thenamespace/namera/blob/main/skills/namera/SKILL.md).

## Without the package

Every page on this site is also Markdown at its URL plus `.md`. [llms.txt](https://namera.ai/llms.txt) lists them
all, and [llms-full.txt](https://namera.ai/llms-full.txt) has every page in one file.

## Next steps

- [Quickstart](./quickstart.md) Build an account, sign a grant and send an operation on Base Sepolia.
- [Security checklist](./security-checklist.md) The rules the agent docs are built on.
