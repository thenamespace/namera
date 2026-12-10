# Contributing to Namera

Bug fixes, features, tests, policies and documentation are welcome. For a large change, open an issue first so we can
agree on the approach.

Read [AGENTS.md](./AGENTS.md) too: it is the full guide to the repository's rules and commands, for people and coding
agents alike.

## Prerequisites

- Node.js 26, pinned in `.node-version`. The published packages support Node.js 22.19 and later.
- pnpm 12, pinned in `package.json` (`packageManager`).
- [Foundry](https://getfoundry.sh) 1.10.1, installed before `pnpm install`: the contracts package installs its Soldeer
  dependencies then, and the test devnet runs anvil. Slither and Halmos are needed only for the contracts' analysis
  commands; see [`contracts/README.md`](./contracts/README.md).

## Setup

```sh
pnpm install
pnpm check
```

`pnpm install` installs the Git hooks (lefthook) and patches TypeScript 7 with the
[Effect language service](https://github.com/Effect-TS/tsgo), so type checking reports Effect diagnostics. In VS Code,
install the recommended extensions (dprint, Oxc, Vitest and TypeScript Native Preview).

## Repository structure

```text
contracts/          @namera-ai/contracts-sol (private): Solidity contracts (Foundry)
packages/sdk/       @namera-ai/sdk: session keys, policies and grants for agents on Kernel 3.3 smart accounts
packages/contracts/ @namera-ai/contracts: ABIs and deployment addresses, generated from contracts/
packages/ui/        @namera-ai/ui (private): the design system
apps/uikit/         @namera-ai/uikit (private): the live showcase of @namera-ai/ui
apps/web/           @namera-ai/web (private): namera.ai, with the docs, policy registry, ecosystem and blog
scripts/            repository tooling: checks, code generation, contract deployments, releases, lint rules
scratchpad/         ad hoc probes (ignored by git)
.changeset/         pending release notes
```

Keep a change within the package that owns the behaviour. Apps depend on packages, never the other way round.

## Workflow

1. Branch from the default branch. Keep one change per branch and pull request.
2. Make the change with its tests and docs.
3. Run the narrowest checks that cover it while you work (see [Validation](./AGENTS.md#validation)), then
   `pnpm check` before you push. It runs everything CI runs.
4. Add a changeset if a consumer of a published package can observe the change.
5. Open a pull request and fill in the template.

The Git hooks format and lint staged files on commit, check the commit message, and run lint, type checking and tests
before a push.

### Commits and pull requests

Use [Conventional Commits](https://www.conventionalcommits.org) with an optional kebab-case scope:

```text
feat(sdk): add retries to the bundler client
fix(web): keep the search query on reload
docs: explain the release workflow
```

commitlint checks commit messages: the commit-msg hook locally, and CI's `Commits` job for every commit in a pull
request. Pull requests merge with a merge commit, so each commit lands on `main` as written; keep them small and
self-contained. The PR title names the merge and follows the same format (the `PR title` workflow checks it).

### Changesets

Add a changeset for every change a consumer of `@namera-ai/sdk` or `@namera-ai/contracts` can observe:

```sh
pnpm changeset
```

Pick the packages and the bump (`patch` for fixes, `minor` for features, `major` for breaking changes) and write one
sentence for the changelog. Tests, docs, tooling and private packages need no changeset.

### Useful commands

| Command                   | What it does                                                            |
| ------------------------- | ----------------------------------------------------------------------- |
| `pnpm check`              | Everything CI runs, in order                                            |
| `pnpm format`             | Format with dprint                                                      |
| `pnpm lint:fix`           | Apply oxlint's automatic fixes                                          |
| `pnpm typecheck`          | Type-check with the Effect language service                             |
| `pnpm test`               | Run the tests once (`pnpm test:watch` to watch)                         |
| `pnpm test:types`         | Run the type tests                                                      |
| `pnpm test:docs`          | Run the examples in the TSDoc                                           |
| `pnpm test:contracts`     | Run the Foundry tests in `contracts/`                                   |
| `pnpm docs:check`         | Check the TSDoc                                                         |
| `pnpm codegen`            | Regenerate barrels, exports maps and the version module                 |
| `pnpm build`              | Build every package                                                     |
| `pnpm api-snapshot`       | Rewrite the API reports (`packages/<name>/etc/`); review the diff       |
| `pnpm contracts:generate` | Regenerate `@namera-ai/contracts` from the build and deployment records |
| `pnpm pack:check`         | Check the packed packages with publint and attw                         |

## Tests

- Each package keeps its tests in `test/`, mirroring `src/`, written with `@effect/vitest`. Packages export their
  source during development, so tests need no build.
- No test doubles: use real implementations, test layers, and MSW for the network. No fixed sleeps, polling races or
  retries.
- Tests that need a chain are named `*.chain.test.ts`, live in `packages/sdk/test/chain/` and run on the `devnet`
  package. It deploys Namera's contracts from the Foundry build: run `pnpm --filter @namera-ai/contracts-sol build`
  once on a fresh clone (`pnpm check` does). Its bundler enforces ERC-7562, as the public mempool does: fix an
  operation it rejects, never route a test around the rejection.
- Every test has 10 seconds. A test that needs longer belongs in smaller tests or a hook.
- Type tests live in `typetest/` (`*.tst.ts`, tstyche).
- Solidity tests live in `contracts/test/` and run with `pnpm test:contracts`.

## Add a community policy

The [policy registry](https://namera.ai/policies) lists the policies a session can use. To add yours, open a pull
request with `apps/web/content/policies/<slug>.mdx`:

```mdx
---
title: Allowlisted swaps
name: A plain name for the policy
builder: Policy.custom
kind: custom
summary: One sentence on what the policy allows or limits.
source: community
author:
  name: Your name
  url: https://example.com
---

What it does, when to use it, the contract's address, and an example.
```

`builder` is the SDK builder the policy is added with (`Policy.custom` for your own contract), `kind` is one of the
kinds in `apps/web/src/lib/taxonomy.ts`, and the frontmatter is checked against
`apps/web/src/lib/schemas.ts` at build. Follow the structure of an existing page, such as
`apps/web/content/policies/spend.mdx`. We review the contract and the page before merging. Writing the policy itself
is covered in [Write a custom policy](https://namera.ai/docs/sdk/write-a-custom-policy).

## Documentation

The docs at [namera.ai/docs](https://namera.ai/docs) are MDX in `apps/web/content/docs/`, ordered by each folder's
`meta.json`. Follow `apps/web/DOCS_STYLE.md`. Code samples must run against the current SDK. Package READMEs stay
short and link to the docs.

Run `pnpm format` after a docs change.

## Releases

Maintainers release from `main` by dispatching the `Release` workflow:

1. With pending changesets, it opens (or updates) the `chore(release): version packages` PR.
2. Merging that PR and dispatching again checks the repository, packs the packages, verifies the tarballs
   (`pnpm release:check`: publint, attw, a clean install that imports every entry point and runs every bin), and
   publishes those exact tarballs with npm provenance, then tags and creates GitHub releases.
3. Once npm serves the versions, dispatch `Release smoke` with the IDs from the release summary: it compares the
   published packages and their provenance with the verified tarballs.

The workflow defaults to a dry run, which versions and verifies inside the runner and publishes nothing.

### First release of a package

npm trusted publishing (OIDC, no npm token) can only be configured for a package that already exists, so a new
published package needs these steps once:

1. Publish a placeholder by hand, under a separate tag so `latest` stays free:
   `npm publish --access public --tag bootstrap` from a folder containing only a `package.json` with the package's
   `name`, `"version": "0.0.0"`, `license` and `repository`.
2. On npmjs.com, add a trusted publisher to the package: GitHub Actions, this repository, workflow `release.yml`, no
   environment. Allow `npm publish`; leave `npm dist-tag` unchecked.
3. In the repository settings, allow GitHub Actions to create pull requests (Actions, General).

## Security

Never report a vulnerability in a public issue or pull request. See [SECURITY.md](./SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under the [Apache License 2.0](./LICENSE).
