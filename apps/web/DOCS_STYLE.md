# Namera docs style guide

How the docs at namera.ai/docs are organized and written. It draws on the Diátaxis framework, the Google developer
documentation style guide, and the way the Effect and ENSForge docs are written. Follow it for every page under
`content/docs`, and for TSDoc and NatSpec, which the reference is generated from.

## Sections and page types

The docs have three sections, each with its own sidebar:

- **SDK** (`/docs/sdk`): guides for `@namera-ai/sdk`.
- **Contracts** (`/docs/contracts`): guides for the Solidity contracts and `@namera-ai/contracts`.
- **API reference** (`/docs/reference`): generated from TSDoc and NatSpec. Never written by hand.

A future package (for example a policies package) gets its own section beside these.

Every hand-written page is one of three types. Say which in the frontmatter (`type`).

| Type       | It is for                       | It contains                                               | It never contains         |
| ---------- | ------------------------------- | --------------------------------------------------------- | ------------------------- |
| `tutorial` | Learning, start to finish       | One path to a working result, with output after each step | Choices, long explanation |
| `guide`    | Getting one task done           | Prerequisites, the steps, options, troubleshooting        | Teaching the basics       |
| `concept`  | Understanding how a thing works | What it is, why it works this way, trade-offs, a diagram  | Steps, full option lists  |

Reference pages are generated (`type: reference`). If a guide needs a full list of options or errors, link the
reference instead of copying it.

**Tests to tell them apart:** could a newcomer follow it without making a decision (tutorial)? Does it assume the
basics and get one result (guide)? Could you read it away from the keyboard (concept)? Would you look it up
mid-task and leave (reference)?

## Titles and descriptions

- Sentence case, no ending punctuation.
- Guides are named for the task, starting with a verb: "Create a grant", "Revoke a grant", "Check calls before
  sending". Concepts are nouns: "Session keys", "The grant lifecycle".
- Every page has a `description` written for search: 120 to 160 characters, one or two sentences, that says what
  the reader gets and names the main terms someone would search for (Namera, the SDK call, session keys, AI agents).
  It shows under the title, in search results and in link previews.
- Every hand-written page has a `prompt`: what a reader pastes into their coding agent to get the page's job done
  in their project. Write it to the agent, in the imperative, naming the docs page's `.md` URL as the source and the
  outcome wanted. Two to four sentences.

## Page anatomy

**Guide:**

1. One opening sentence that states the outcome: "This guide creates a grant and hands it to an agent."
2. `## Prerequisites`: short lines with links (an account, a session key, a funded testnet account). Never in a
   callout.
3. The task, in `##` sections in the order you do them. Never number headings, and never use a steps component.
4. After each runnable example, its output and two to four one-sentence paragraphs that explain it, one idea each.
5. `## Options` when the main call has options worth knowing here. Link the reference for the rest.
6. `## Troubleshooting`: one `###` per error the reader can hit, with cause and fix in one to three sentences.
7. `## Next steps`: two to four links.

**Concept:**

1. The first sentence defines the thing: "A session key is a key your account accepts only within limits you set."
2. A diagram when there is a flow or a structure: a `` ```mermaid `` block (`sequenceDiagram` for who calls whom,
   `flowchart LR` for decisions, `stateDiagram-v2` for lifecycles). Keep it short: six participants or nodes is plenty,
   and labels are a few words. Wide flows read better left to right than top to bottom.
3. `##` sections, each one idea. Show a short example where it helps, not a procedure.
4. Cross-link the guides that use the concept, inline: "See [Create a grant](...)."

**Tutorial** (the quickstart only, for now): `##` sections in order from an empty folder to a working result, output
after every section, no options. Headings are not numbered.

## Voice

- Write to "you". Use the imperative in steps ("Install the SDK"). Present tense, active voice.
- One claim per sentence, mostly under 20 words. Paragraphs of one to three sentences.
- Define a term in bold the first time it appears, then use exactly that term everywhere. See the glossary below.
- State facts plainly. "The grant is not sent on chain" beats "Note that the grant won't actually be sent".
- Put edge cases right after the rule, as one flat sentence: "A call the session doesn't allow fails on chain."
- Name things again instead of pointing back. No "above", "below", "the method mentioned earlier", or an
  ambiguous "this".
- No marketing. Don't write "simply", "just", "easy", "seamless", "powerful", "leverage", "utilize", "e.g.",
  "i.e." or "etc.". Write "for example" and "that is".
- No "·" separators, no emoji.

**Examples of the voice:**

- "A session is deny by default: the agent may only make the calls a policy allows."
- "Nothing is sent on chain. The owner signs once, and the grant holds the signature."
- "The result is `undefined` when the grant was never enabled on that chain, so you can check it without a `try`."
- "Revoking stops new operations. It can't undo an operation that is already confirmed."

## Callouts

Use `<Callout>` at most twice per page, never two in a row, and always with a title that states the rule.

- `tone="note"`: why something works the way it does.
- `tone="warn"`: a footgun that costs time.
- `tone="danger"`: anything that can lose funds or widen what an agent may do. Lead with the
  consequence, then what to do: "**An unrestricted session can spend everything.** Add a spend limit."

Prerequisites and anything required to succeed are never callouts.

## Code examples

- Every runnable example is complete: all imports, realistic values, no `...`. Mark omitted code with a comment:
  `// define the session as in "Define a session"`.
- Give every block a title (the file name) and a language: `` ```ts title="grant.ts" ``.
- Show results with `// =>` comments for values, and an `Output` block for console output.
- Show failure as well as success when the failure is the point (a refused call, an expired session).
- Realistic values: real chain objects (`baseSepolia`), checksummed addresses, `parseUnits("25", 6)` for USDC.
  Secrets come from the environment: `process.env.OWNER_KEY as Hex`. Never print a real key.
- One example network: **Base Sepolia** for guides. One example token: **USDC** (6 decimals).
- Guides that build on each other import from the previous step's file (`import { account } from "./account.ts"`)
  instead of repeating setup.
- Use tabs only for package managers and for the Promise and Effect APIs, never for frameworks.
- Code blocks type-check against the SDK in CI.

## Reference (TSDoc and NatSpec)

The reference is generated, so the source is the page. Every exported symbol has:

- A one-sentence summary that starts with a verb ("Creates…", "Checks whether…", "Returns…") and doesn't repeat
  the name.
- `**When to use**` and `**Details**` sections when the summary isn't enough, and `**Gotchas**` for footguns.
- At least one `**Example** (Title)` with a `ts import.meta.vitest` fence, so it runs as a test.
- `@category`, `@since` and `@stability`.
- Errors it can fail with, named by tag.

Solidity uses NatSpec: `@notice` for users, `@dev` for integrators, `@param`, `@return`, and `@custom:security` for
security notes. Every external function, event and error has NatSpec.

## Glossary

Use these terms exactly, and only these.

| Term                       | Means                                                                 | Not                           |
| -------------------------- | --------------------------------------------------------------------- | ----------------------------- |
| **account**                | The owner's Kernel 3.3 smart account                                  | wallet (except in titles)     |
| **owner**                  | A key or passkey that controls the account                            | admin, signer                 |
| **agent**                  | The software that acts with a session key                             | bot, AI (alone)               |
| **session key**            | The agent's key, accepted only within a session                       | session signer, sub-key       |
| **session**                | A session key, a time window and a list of policies                   | permission set, scope         |
| **policy**                 | One rule a session enforces on chain                                  | rule (in code), limit (alone) |
| **grant**                  | A session bound to an account by the owner's signature                | permission, delegation        |
| **enable**                 | A grant's first use on a chain, which installs its session there      | activate, register            |
| **revoke**                 | Ending a grant on chain                                               | cancel, disable               |
| **operation**              | A user operation (ERC-4337) the agent sends                           | transaction (for user ops)    |
| **bundler**, **paymaster** | ERC-4337 infrastructure                                               |                               |
| **grant request**          | An agent's proposal of the session it needs, for the owner to approve | access request                |

## Review checklist

1. The page is one type, and its frontmatter says which.
2. Sentence-case title; one-sentence description under 160 characters.
3. The first sentence states the outcome (guide) or defines the thing (concept).
4. Prerequisites come before the steps and are not a callout.
5. Every runnable block has a title, imports, realistic values and no `...`, and type-checks.
6. Results follow the code that produces them.
7. At most two callouts; a `danger` callout wherever funds or permissions are at stake.
8. No banned words, no "above/below", one term per concept (glossary).
9. Options and errors link the reference rather than copying it.
10. The page ends with next steps.
11. The page states anything specific to a chain or version, and flags experimental APIs.
