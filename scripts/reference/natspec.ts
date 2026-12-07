import * as Arr from "effect/Array"
import * as Predicate from "effect/Predicate"

/** The NatSpec of a contract or one of its members. */
export interface NatSpec {
  readonly title?: string | undefined
  readonly notice?: string | undefined
  readonly dev?: string | undefined
  readonly params: Readonly<Record<string, string>>
  /** By return name, or by position (`_0`, `_1`) for unnamed returns and source `@return` tags. */
  readonly returns: Readonly<Record<string, string>>
  /** `@custom:<name>` tags by name (`security`). */
  readonly custom: Readonly<Record<string, string>>
  readonly inheritdoc?: string | undefined
}

/** A member kind that has an ABI entry and NatSpec. */
export type MemberKind = "function" | "event" | "error"

/** A documented member of a Solidity contract, as the source declares it. */
export interface SolidityMember {
  readonly kind: MemberKind
  readonly name: string
  readonly arity: number
  readonly doc: NatSpec
}

/** A contract, interface or library of a Solidity file: its bases, NatSpec and documented members. */
export interface SolidityContract {
  readonly name: string
  readonly bases: ReadonlyArray<string>
  readonly doc: NatSpec | undefined
  readonly members: ReadonlyArray<SolidityMember>
}

const emptyNatSpec: NatSpec = { params: {}, returns: {}, custom: {} }

const isEmpty = (doc: NatSpec) =>
  doc.notice === undefined && doc.dev === undefined && doc.title === undefined
  && Object.keys(doc.params).length === 0 && Object.keys(doc.returns).length === 0
  && Object.keys(doc.custom).length === 0

/**
 * Parses NatSpec lines (without their `///`): `@title`, `@notice` (also untagged leading text), `@dev`,
 * `@param <name>`, `@return`, `@inheritdoc` and `@custom:<name>`. A tag runs until the next one; its lines keep their
 * breaks, so Markdown lists survive.
 */
export const parseNatSpec = (lines: ReadonlyArray<string>): NatSpec => {
  const fields: { title?: Array<string>; notice?: Array<string>; dev?: Array<string>; inheritdoc?: Array<string> } = {}
  const params: Record<string, Array<string>> = {}
  const returns: Array<Array<string>> = []
  const custom: Record<string, Array<string>> = {}
  let current: Array<string> = (fields.notice = [])

  for (const line of lines) {
    const tag = /^\s*@(?<name>[\w:-]+)\s?(?<rest>.*)$/.exec(line)?.groups
    if (tag === undefined) {
      current.push(line)
      continue
    }
    const name = tag["name"]!
    const rest = tag["rest"]!
    if (name === "param") {
      const [, param = "", text = ""] = /^(\w+)\s*(.*)$/.exec(rest) ?? []
      current = params[param] = [text]
    } else if (name === "return") {
      current = [rest]
      returns.push(current)
    } else if (name.startsWith("custom:")) {
      current = custom[name.slice("custom:".length)] = [rest]
    } else if (name === "title" || name === "notice" || name === "dev" || name === "inheritdoc") {
      current = fields[name] = [...(fields[name] ?? []), rest]
    } else {
      // `@author` and unknown tags are not rendered.
      current = []
    }
  }

  const text = (lines: ReadonlyArray<string> | undefined) => {
    const joined = lines === undefined ? "" : Arr.join(lines, "\n").trim()
    return joined === "" ? undefined : joined
  }
  const record = (entries: Record<string, Array<string>>) =>
    Object.fromEntries(Arr.map(Object.entries(entries), ([key, lines]) => [key, text(lines) ?? ""]))
  return {
    title: text(fields.title),
    notice: text(fields.notice),
    dev: text(fields.dev),
    params: record(params),
    returns: Object.fromEntries(returns.map((lines, index) => [`_${index}`, text(lines) ?? ""])),
    custom: record(custom),
    inheritdoc: text(fields.inheritdoc)
  }
}

/** The number of top-level comma-separated items between the parenthesis at `open` and its match. */
const arityAt = (text: string, open: number) => {
  let depth = 0
  let commas = 0
  let content = false
  for (let index = open; index < text.length; index++) {
    const char = text[index]!
    if (char === "(") depth++
    else if (char === ")") {
      depth--
      if (depth === 0) return content ? commas + 1 : 0
    } else if (depth === 1 && char === ",") commas++
    else if (depth >= 1 && !/\s/.test(char)) content = true
  }
  return 0
}

const contractDeclaration = /^(?:abstract\s+)?(?:contract|interface|library)\s+(?<name>\w+)/
const memberDeclaration = /^(?<kind>function|event|error)\s+(?<name>\w+)\s*\(/
// A public state variable: Solidity gives it a getter function (mappings and arrays take arguments, not counted).
const publicVariable = /^[\w.[\]\s]*?\bpublic\b[^=;(]*?\b(?<name>\w+)\s*(?:=|;)/

/**
 * Reads the contracts of a Solidity file and the NatSpec (`///` lines) of each contract and member. A doc block
 * belongs to the declaration after it, past plain `//` comments (such as `// slither-disable-next-line`, which makes
 * solc drop a contract's NatSpec); a blank line ends it. Members documented outside any contract (file-level errors)
 * go to a contract named `""`.
 */
export const parseSolidity = (source: string): Array<SolidityContract> => {
  const lines = source.split("\n")
  const offsets: Array<number> = []
  let offset = 0
  for (const line of lines) {
    offsets.push(offset)
    offset += line.length + 1
  }
  const contracts: Array<
    { name: string; bases: Array<string>; doc: NatSpec | undefined; members: Array<SolidityMember> }
  > = [
    { name: "", bases: [], doc: undefined, members: [] }
  ]
  let pending: Array<string> | undefined

  lines.forEach((line, index) => {
    const trimmed = line.trim()
    if (trimmed.startsWith("///")) {
      ;(pending ??= []).push(trimmed.slice(3).replace(/^ /, ""))
      return
    }
    if (trimmed.startsWith("//")) return
    const doc = pending === undefined ? undefined : parseNatSpec(pending)
    pending = undefined
    if (trimmed === "") return

    const contract = contractDeclaration.exec(trimmed)?.groups
    if (contract !== undefined) {
      const header = source.slice(offsets[index]!, source.indexOf("{", offsets[index]!))
      const inherits = /\bis\b([\s\S]*)$/.exec(header)?.[1] ?? ""
      const bases = Arr.flatMap(inherits.split(","), (base) => {
        const name = /^\s*(\w+)/.exec(base)?.[1]
        return name === undefined ? [] : [name]
      })
      contracts.push({ name: contract["name"]!, bases, doc, members: [] })
      return
    }
    if (doc === undefined) return
    const owner = contracts[contracts.length - 1]!
    const member = memberDeclaration.exec(trimmed)
    if (member !== null) {
      const open = offsets[index]! + line.indexOf("(")
      owner.members.push({
        kind: member.groups!["kind"] as MemberKind,
        name: member.groups!["name"]!,
        arity: arityAt(source, open),
        doc
      })
      return
    }
    const variable = publicVariable.exec(trimmed)?.groups?.["name"]
    if (variable !== undefined) owner.members.push({ kind: "function", name: variable, arity: 0, doc })
  })

  return contracts.filter((contract) => contract.name !== "" || contract.members.length > 0)
}

/** Fills what `doc` leaves out from `base`: Solidity's `@inheritdoc` copies the base's tags, and the member's own win. */
const inherit = (base: NatSpec, doc: NatSpec): NatSpec => ({
  title: doc.title ?? base.title,
  notice: doc.notice ?? base.notice,
  dev: doc.dev ?? base.dev,
  params: { ...base.params, ...doc.params },
  returns: { ...base.returns, ...doc.returns },
  custom: { ...base.custom, ...doc.custom }
})

/**
 * The source NatSpec of a member of `contract`: its own, else the first of its bases' (depth first, in `is` order),
 * following `@inheritdoc`. Matched by kind, name and number of parameters. Events and errors declared elsewhere (a
 * library of errors) are found by name across every contract.
 */
export const sourceMemberDoc = (
  contracts: ReadonlyArray<SolidityContract>,
  contract: string,
  member: { readonly kind: MemberKind; readonly name: string; readonly arity: number }
): NatSpec | undefined => {
  const matches = (candidate: SolidityMember) =>
    candidate.kind === member.kind && candidate.name === member.name && candidate.arity === member.arity
  const resolve = (doc: NatSpec, seen: Set<string>): NatSpec => {
    if (doc.inheritdoc === undefined) return doc
    const base = find(doc.inheritdoc, seen)
    return base === undefined ? doc : inherit(base, doc)
  }
  const find = (name: string, seen: Set<string>): NatSpec | undefined => {
    if (seen.has(name)) return undefined
    seen.add(name)
    for (const candidate of contracts.filter((entry) => entry.name === name)) {
      const own = candidate.members.find(matches)
      if (own !== undefined) return resolve(own.doc, seen)
      for (const base of candidate.bases) {
        const inherited = find(base, seen)
        if (inherited !== undefined) return inherited
      }
    }
    return undefined
  }

  const found = find(contract, new Set())
  if (found !== undefined || member.kind === "function") return found
  const elsewhere = contracts.flatMap((entry) => entry.members).find(matches)
  return elsewhere === undefined ? undefined : resolve(elsewhere.doc, new Set())
}

/** The NatSpec of one `devdoc` or `userdoc` entry of solc's output (`details`, `notice`, `params`, `returns`, `custom:*`). */
const natSpecOfEntry = (entry: unknown): NatSpec => {
  if (!Predicate.isObject(entry)) return emptyNatSpec
  const fields = entry as Record<string, unknown>
  const string = (value: unknown) => (Predicate.isString(value) && value.trim() !== "" ? value.trim() : undefined)
  const strings = (value: unknown) =>
    Predicate.isObject(value)
      ? Object.fromEntries(
        Object.entries(value as Record<string, unknown>).flatMap(([key, text]) => {
          const parsed = string(text)
          return parsed === undefined ? [] : [[key, parsed]]
        })
      )
      : {}
  return {
    title: string(fields["title"]),
    notice: string(fields["notice"]),
    dev: string(fields["details"]),
    params: strings(fields["params"]),
    returns: strings(fields["returns"]),
    custom: Object.fromEntries(
      Object.entries(fields).flatMap(([key, value]) => {
        const parsed = string(value)
        return key.startsWith("custom:") && parsed !== undefined ? [[key.slice("custom:".length), parsed]] : []
      })
    )
  }
}

const merge = (docs: ReadonlyArray<NatSpec>): NatSpec | undefined => {
  const merged = Arr.reduce(docs, emptyNatSpec, (base, doc) => inherit(base, doc))
  return isEmpty(merged) ? undefined : merged
}

/** NatSpec from a Foundry build artifact's `metadata.output` (`devdoc` and `userdoc`, keyed by ABI signature). */
export interface BuildNatSpec {
  readonly contract: NatSpec | undefined
  readonly member: (kind: MemberKind, signature: string) => NatSpec | undefined
}

/** Reads the `devdoc` and `userdoc` solc writes into a Foundry artifact's metadata. */
export const buildNatSpec = (
  devdoc: Readonly<Record<string, unknown>>,
  userdoc: Readonly<Record<string, unknown>>
): BuildNatSpec => {
  const group = { function: "methods", event: "events", error: "errors" } as const
  const entries = (doc: Readonly<Record<string, unknown>>, kind: MemberKind, signature: string): Array<unknown> => {
    const byKind = doc[group[kind]]
    if (!Predicate.isObject(byKind)) return []
    const entry = (byKind as Record<string, unknown>)[signature]
    // solc lists each error's docs as an array, one per declaration.
    return Array.isArray(entry) ? entry : entry === undefined ? [] : [entry]
  }
  return {
    contract: merge([natSpecOfEntry(devdoc), natSpecOfEntry(userdoc)]),
    member: (kind, signature) =>
      merge(Arr.map([...entries(devdoc, kind, signature), ...entries(userdoc, kind, signature)], natSpecOfEntry))
  }
}
