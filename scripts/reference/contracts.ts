import * as Arr from "effect/Array"
import * as Order from "effect/Order"
import * as Predicate from "effect/Predicate"
import type { Abi, AbiEvent, AbiFunction, AbiParameter } from "viem"

import {
  codeBlock,
  escapeMdx,
  frontmatter,
  heading,
  inlineCode,
  kebabCase,
  plainLine,
  table,
  tableCell
} from "./mdx.ts"
import type { MemberKind, NatSpec } from "./natspec.ts"
import { referenceSummaries } from "./summaries.ts"

/** One version of a contract in `@namera-ai/contracts`: label, address, ABI and the chains it is deployed on. */
export interface ContractVersion {
  readonly version: number
  readonly label: string
  readonly address: string
  readonly abi: ReadonlyArray<unknown>
  readonly chainIds: ReadonlyArray<number>
}

/** A contract of `@namera-ai/contracts`, as one reference page. */
export interface PackageContract {
  readonly name: string
  readonly slug: string
  /** Newest first. */
  readonly versions: ReadonlyArray<ContractVersion>
}

/** The NatSpec the page of one contract renders, wherever it was read from. */
export interface ContractDocs {
  readonly contract: NatSpec | undefined
  readonly member: (kind: MemberKind, item: AbiMember) => NatSpec | undefined
}

/** A function, event or error of an ABI. */
export type AbiMember = AbiFunction | AbiEvent | Extract<Abi[number], { readonly type: "error" }>

/**
 * The contracts of `@namera-ai/contracts`: each namespace export with `v<n>` versions (`SpendPolicy.v1`). Other
 * exports (`External`, `Contract`) carry no ABI and are skipped.
 */
export const packageContracts = (module: Readonly<Record<string, unknown>>): Array<PackageContract> =>
  Arr.flatMap(Object.entries(module), ([name, namespace]) => {
    if (!Predicate.isObject(namespace)) return []
    const versions = Arr.flatMap(Object.entries(namespace as Record<string, unknown>), ([key, value]) => {
      const version = /^v(?<n>[1-9][0-9]*)$/.exec(key)?.groups?.["n"]
      if (version === undefined || !Predicate.isObject(value)) return []
      const { label, address, abi, deployments } = value as Record<string, unknown>
      if (!Predicate.isString(label) || !Predicate.isString(address) || !Array.isArray(abi)) return []
      const chainIds = Predicate.isObject(deployments) ? Arr.map(Object.keys(deployments), Number) : []
      return [{ version: Number(version), label, address, abi, chainIds: Arr.sort(chainIds, Order.Number) }]
    })
    if (versions.length === 0) return []
    return [{
      name,
      slug: kebabCase(name),
      versions: Arr.sort(versions, Order.flip(Order.mapInput(Order.Number, (entry: ContractVersion) => entry.version)))
    }]
  })

/** The sidebar group of a contract: validators, policies, or the Smart Sessions core (module and hook). */
export const contractGroup = (name: string): string =>
  name.endsWith("Validator") ? "Validators" : name.endsWith("Policy") ? "Policies" : "Smart Sessions"

/** The canonical type of an ABI parameter, as solc keys its NatSpec: tuples expanded, `(address,bytes)[]`. */
const canonicalType = (parameter: AbiParameter): string => {
  if (!parameter.type.startsWith("tuple")) return parameter.type
  const components = "components" in parameter ? parameter.components : []
  return `(${Arr.join(Arr.map(components, canonicalType), ",")})${parameter.type.slice("tuple".length)}`
}

/** The signature solc keys a member's NatSpec by: `transfer(address,uint256)`. */
export const abiSignature = (item: AbiMember): string =>
  `${item.name}(${Arr.join(Arr.map(item.inputs, canonicalType), ",")})`

/** The type a reader knows a parameter by: the struct, enum or contract name for tuples and addresses. */
const displayType = (parameter: AbiParameter): string => {
  const internal = parameter.internalType
  if (internal === undefined) return parameter.type
  return internal.replace(/^(struct|enum|contract)\s+/, "").replace(/^[\w]+\./, "")
}

const parameterList = (
  parameters: ReadonlyArray<AbiParameter>,
  options: { readonly indexed?: boolean; readonly multiline: boolean }
) => {
  const items = Arr.map(parameters, (parameter) =>
    Arr.join(
      [
        displayType(parameter),
        ...(options.indexed === true && "indexed" in parameter && parameter.indexed === true ? ["indexed"] : []),
        ...(parameter.name === undefined || parameter.name === "" ? [] : [parameter.name])
      ],
      " "
    ))
  return options.multiline && items.length > 0
    ? `(\n${Arr.join(Arr.map(items, (item) => `  ${item}`), ",\n")}\n)`
    : `(${Arr.join(items, ", ")})`
}

const declaration = (item: AbiMember, multiline: boolean): string => {
  if (item.type === "event") {
    return `event ${item.name}${parameterList(item.inputs, { indexed: true, multiline })}${
      item.anonymous ? " anonymous" : ""
    }`
  }
  if (item.type === "error") return `error ${item.name}${parameterList(item.inputs, { multiline })}`
  const mutability = item.stateMutability === "nonpayable" ? "" : ` ${item.stateMutability}`
  const returns = item.outputs.length === 0 ? "" : ` returns ${parameterList(item.outputs, { multiline: false })}`
  return `function ${item.name}${parameterList(item.inputs, { multiline })} external${mutability}${returns}`
}

/**
 * The Solidity declaration of an ABI member, `function usage(bytes32 configId, …) external view returns (uint256)`,
 * with one parameter per line when it would not fit on one.
 */
export const soliditySignature = (item: AbiMember): string => {
  const inline = declaration(item, false)
  return inline.length <= 100 ? inline : declaration(item, true)
}

const prose = (doc: NatSpec | undefined) => [
  ...(doc?.notice === undefined ? [] : [escapeMdx(doc.notice)]),
  ...(doc?.dev === undefined ? [] : [escapeMdx(doc.dev)]),
  ...Arr.map(
    Object.entries(doc?.custom ?? {}),
    ([name, text]) => `**${escapeMdx(name.charAt(0).toUpperCase() + name.slice(1))}** ${escapeMdx(text)}`
  )
]

const parameterTable = (
  title: string,
  parameters: ReadonlyArray<AbiParameter>,
  describe: (parameter: AbiParameter, index: number) => string | undefined
) => {
  const descriptions = Arr.map(parameters, describe)
  // Names and types are in the declaration already; the table only earns its place with NatSpec.
  if (descriptions.every((description) => description === undefined || description === "")) return []
  return [
    `**${title}**`,
    table(
      ["Name", "Type", "Description"],
      Arr.map(parameters, (parameter, index) => [
        tableCell(parameter.name === undefined || parameter.name === "" ? "" : inlineCode(parameter.name)),
        tableCell(inlineCode(displayType(parameter))),
        tableCell(descriptions[index] ?? "")
      ])
    )
  ]
}

/** A source `@return` tag names its return first when the return is named. */
const returnDoc = (doc: NatSpec | undefined, parameter: AbiParameter, index: number) => {
  const name = parameter.name ?? ""
  const byName = name === "" ? undefined : doc?.returns[name]
  if (byName !== undefined) return byName
  const positional = doc?.returns[`_${index}`]
  return name !== "" && positional?.startsWith(`${name} `) ? positional.slice(name.length + 1) : positional
}

const memberSection = (item: AbiMember, docs: ContractDocs, id: string) => {
  const doc = docs.member(item.type, item)
  return [
    heading(3, item.name, id),
    codeBlock("solidity", soliditySignature(item)),
    ...prose(doc),
    ...parameterTable("Parameters", item.inputs, (parameter) => doc?.params[parameter.name ?? ""]),
    ...(item.type === "function"
      ? parameterTable("Returns", item.outputs, (parameter, index) => returnDoc(doc, parameter, index))
      : [])
  ]
}

/** The description of a contract page: the first sentence of its `@notice`. */
export const contractDescription = (contract: PackageContract, doc: NatSpec | undefined): string => {
  const notice = doc?.notice === undefined ? undefined : plainLine(doc.notice)
  if (notice === undefined) return `The ABI, NatSpec and deployed addresses of ${contract.name}.`
  return /^.+?\.(?=\s|$)/.exec(notice)?.[0] ?? notice
}

/**
 * The reference page of a contract: its NatSpec, import and label, its addresses per chain, then its functions,
 * events and errors from the newest version's ABI, each with its Solidity declaration and NatSpec.
 */
export const renderContractPage = (
  contract: PackageContract,
  docs: ContractDocs,
  chainName: (chainId: number) => string | undefined
): string => {
  const latest = contract.versions[0]!
  const used = new Map<string, number>()
  const id = (base: string) => {
    const count = (used.get(base) ?? 0) + 1
    used.set(base, count)
    return count === 1 ? base : `${base}-${count}`
  }
  const members = (type: MemberKind) =>
    Arr.filter(latest.abi as ReadonlyArray<AbiMember>, (item): item is AbiMember => item.type === type)
  const section = (title: string, type: MemberKind) => {
    const items = members(type)
    return items.length === 0 ? [] : [
      heading(2, title, id(title.toLowerCase())),
      ...Arr.flatMap(items, (item) => memberSection(item, docs, id(item.name.toLowerCase())))
    ]
  }
  const addressRows = Arr.flatMap(contract.versions, (version) =>
    Arr.map(version.chainIds, (chainId) => [
      tableCell(inlineCode(version.label)),
      tableCell(chainName(chainId) ?? String(chainId)),
      tableCell(String(chainId)),
      tableCell(inlineCode(version.address))
    ]))
  // The address is the same on every chain (CREATE2), so a version without deployments still has one.
  const addresses = addressRows.length === 0
    ? [`Not deployed yet. Its CREATE2 address is ${inlineCode(latest.address)} on every chain.`]
    : [table(["Version", "Chain", "Chain id", "Address"], addressRows)]

  const description = contractDescription(contract, docs.contract)
  const blocks = [
    frontmatter({
      title: contract.name,
      description,
      summary: referenceSummaries.get(`contracts/${contract.slug}`),
      type: "reference"
    }),
    // The description is the notice's first sentence; a longer notice is shown whole.
    ...prose(
      docs.contract?.notice !== undefined && plainLine(docs.contract.notice) === description
        ? { ...docs.contract, notice: undefined }
        : docs.contract
    ),
    codeBlock(
      "ts",
      `import { ${contract.name} } from "@namera-ai/contracts"\n\n${contract.name}.v${latest.version}.address`
    ),
    heading(2, "Addresses", id("addresses")),
    ...addresses,
    ...section("Functions", "function"),
    ...section("Events", "event"),
    ...section("Errors", "error")
  ]
  return `${Arr.join(blocks, "\n\n")}\n`
}
