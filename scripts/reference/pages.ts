import * as Arr from "effect/Array"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Order from "effect/Order"
import * as Path from "effect/Path"
import * as Schema from "effect/Schema"

import { SetupError } from "../errors.ts"
import { abiSignature, contractGroup, type PackageContract, renderContractPage } from "./contracts.ts"
import { kebabCase } from "./mdx.ts"
import { buildNatSpec, type NatSpec, parseSolidity, type SolidityContract, sourceMemberDoc } from "./natspec.ts"
import { barrelModules, readModule, sdkBarrels, sdkGroups, type SdkModule } from "./sdk.ts"
import { renderModulePage } from "./sdkPage.ts"

/** A generated page: its path under the reference folder and its MDX. */
export interface Page {
  readonly file: string
  readonly content: string
}

/**
 * A Fumadocs `meta.json` for a package's reference: `---Group---` separators, then the group's pages. Each package's
 * reference is a root folder, so its sidebar shows only that package.
 */
const metaFile = (
  title: string,
  groups: ReadonlyArray<{ readonly title: string; readonly slugs: ReadonlyArray<string> }>
) =>
  `${
    JSON.stringify(
      {
        title,
        root: true,
        pages: groups.flatMap((group) => group.slugs.length === 0 ? [] : [`---${group.title}---`, ...group.slugs])
      },
      null,
      2
    )
  }\n`

/**
 * Reads the public modules of the SDK (`src` of `@namera-ai/sdk`) from its entry barrels. A module re-exported by
 * several barrels is read once, under the first barrel's entry; a name taken by another module's slug is prefixed with
 * its entry (`node-keystore`).
 */
export const sdkModules = Effect.fn("reference.sdkModules")(function*(src: string) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path

  const modules: Array<SdkModule> = []
  const seen = new Set<string>()
  for (const barrel of sdkBarrels) {
    const barrelFile = path.join(src, barrel.file)
    if (!(yield* fs.exists(barrelFile))) continue
    for (const module of barrelModules(barrelFile, yield* fs.readFileString(barrelFile))) {
      const file = path.resolve(path.dirname(barrelFile), module.path)
      if (seen.has(file)) continue
      seen.add(file)

      const entryName = Arr.lastNonEmpty(barrel.entry.split("/") as Arr.NonEmptyArray<string>)
      const taken = modules.some((existing) => existing.slug === kebabCase(module.name))
      modules.push(readModule({
        file,
        text: yield* fs.readFileString(file),
        name: module.name,
        entry: barrel.entry,
        slug: taken ? `${entryName}-${kebabCase(module.name)}` : kebabCase(module.name),
        title: taken ? `${module.name} (${entryName})` : module.name
      }))
    }
  }
  return modules
})

/** The SDK reference: a page per module and the sidebar, grouped by `sdkGroups`, the errors, then anything else. */
export const sdkPages = (modules: ReadonlyArray<SdkModule>): Array<Page> => {
  const slugs = Arr.map(modules, (module) => module.slug)
  const grouped = new Set(Arr.flatMap(sdkGroups, (group) => group.slugs))
  const errors = Arr.filter(slugs, (slug) => slug.endsWith("-error"))
  const groups = [
    ...Arr.map(
      sdkGroups,
      (group) => ({ title: group.title, slugs: Arr.filter(group.slugs, (slug) => slugs.includes(slug)) })
    ),
    { title: "Errors", slugs: errors },
    { title: "Other", slugs: Arr.filter(slugs, (slug) => !grouped.has(slug) && !errors.includes(slug)) }
  ]
  return [
    ...Arr.map(modules, (module) => ({ file: `sdk/${module.slug}.mdx`, content: renderModulePage(module) })),
    { file: "sdk/meta.json", content: metaFile("SDK", groups) }
  ]
}

const ArtifactDocs = Schema.Struct({
  metadata: Schema.Struct({
    output: Schema.Struct({
      devdoc: Schema.Record(Schema.String, Schema.Unknown),
      userdoc: Schema.Record(Schema.String, Schema.Unknown)
    })
  })
})

/** Every contract, interface and library under a Foundry `src` folder, with its NatSpec. */
export const solidityContracts = Effect.fn("reference.solidityContracts")(function*(src: string) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const files = Arr.sort(yield* fs.glob("**/*.sol", { root: src }), Order.String)
  return yield* Effect.forEach(files, (file) => Effect.map(fs.readFileString(path.join(src, file)), parseSolidity))
    .pipe(
      Effect.map(Arr.flatten)
    )
})

const fillFrom = (primary: NatSpec | undefined, fallback: NatSpec | undefined): NatSpec | undefined =>
  primary === undefined ? fallback : fallback === undefined ? primary : {
    title: primary.title ?? fallback.title,
    notice: primary.notice ?? fallback.notice,
    dev: primary.dev ?? fallback.dev,
    params: { ...fallback.params, ...primary.params },
    returns: { ...fallback.returns, ...primary.returns },
    custom: { ...fallback.custom, ...primary.custom }
  }

/**
 * The contracts reference: a page per contract of `@namera-ai/contracts` and the sidebar. Member NatSpec comes from
 * the Foundry build (`out/<Name>.sol/<Name>.json`, solc's own resolution of `@inheritdoc` and dependencies) when it
 * exists, and from the Solidity sources otherwise, so the docs build without Foundry. A contract's own NatSpec is read
 * from the sources first: solc drops it when a `// slither-disable` line sits between it and the contract.
 */
export const contractPages = Effect.fn("reference.contractPages")(function*(options: {
  readonly contracts: ReadonlyArray<PackageContract>
  readonly sources: ReadonlyArray<SolidityContract>
  /** The Foundry build output folder (`contracts/out`); it may not exist. */
  readonly out: string
  readonly chainName: (chainId: number) => string | undefined
}) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path

  const pages: Array<Page> = []
  for (const contract of options.contracts) {
    const artifact = path.join(options.out, `${contract.name}.sol`, `${contract.name}.json`)
    const build = (yield* fs.exists(artifact))
      ? yield* fs.readFileString(artifact).pipe(
        Effect.flatMap(Schema.decodeUnknownEffect(Schema.fromJsonString(ArtifactDocs))),
        Effect.map(({ metadata }) => buildNatSpec(metadata.output.devdoc, metadata.output.userdoc)),
        Effect.mapError((cause) => SetupError.make({ message: `${artifact}: ${String(cause)}` }))
      )
      : undefined
    const source = options.sources.find((entry) => entry.name === contract.name)
    pages.push({
      file: `contracts/${contract.slug}.mdx`,
      content: renderContractPage(contract, {
        contract: fillFrom(source?.doc, build?.contract),
        member: (kind, item) =>
          fillFrom(
            build?.member(kind, abiSignature(item)),
            sourceMemberDoc(options.sources, contract.name, { kind, name: item.name, arity: item.inputs.length })
          )
      }, options.chainName)
    })
  }

  const groupTitles = Arr.filter(
    ["Smart Sessions", "Validators", "Policies"],
    (title) => options.contracts.some((contract) => contractGroup(contract.name) === title)
  )
  const groups = Arr.map(groupTitles, (title) => ({
    title,
    slugs: Arr.map(
      Arr.filter(options.contracts, (contract) => contractGroup(contract.name) === title),
      (contract) => contract.slug
    )
  }))
  pages.push({ file: "contracts/meta.json", content: metaFile("Contracts", groups) })
  return pages
})

/**
 * Replaces the generated folders (`sdk/`, `contracts/`) of the reference with `pages`. The folder's own
 * `index.mdx` and `meta.json` are written by hand and stay.
 */
export const writePages = Effect.fn("reference.writePages")(function*(dir: string, pages: ReadonlyArray<Page>) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path

  for (const folder of ["sdk", "contracts"]) {
    yield* fs.remove(path.join(dir, folder), { recursive: true, force: true })
  }
  for (const page of pages) {
    const file = path.join(dir, page.file)
    yield* fs.makeDirectory(path.dirname(file), { recursive: true })
    yield* fs.writeFileString(file, page.content)
  }
})
