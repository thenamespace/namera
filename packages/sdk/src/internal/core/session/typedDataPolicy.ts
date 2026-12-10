import * as Address from "ox/Address"
import * as Hash from "ox/Hash"
import * as Hex from "ox/Hex"
import * as TypedData from "ox/TypedData"

import { compare, type Comparison, type Word } from "./condition.ts"
import type { Policy } from "./policy.ts"
import { type Problem, problem } from "./problem.ts"

// A `signTypedData` policy's rules: the typed data a session key may sign, from which contract, with conditions on its
// fields.

const checksum = (value: unknown): Address.Address | undefined =>
  typeof value === "string" && Address.validate(value, { strict: false }) ? Address.checksum(value) : undefined

/**
 * A typed-data struct the session key may sign, with the rules on its fields.
 *
 * @internal
 */
export interface Signature {
  readonly verifier: Address.Address
  readonly domainSeparator: Hex.Hex
  readonly contentsType: string
  readonly typeHash: Hex.Hex
  readonly fields: ReadonlyArray<
    { readonly field: string; readonly index: number; readonly word: Word; readonly comparison: Comparison }
  >
  readonly source: number
}

/** How a typed-data field's word is read, or why a condition on it isn't supported. */
const fieldWord = (type: string, types: TypedDataTypes): Word | string => {
  if (type === "string" || type === "bytes") return { type: "hash", of: type }
  if (type === "address") return { type: "address" }
  if (type === "bool") return { type: "bool" }
  const uint = /^uint(\d*)$/.exec(type)
  if (uint !== null) return { type: "uint", bits: uint[1] === "" ? 256 : Number(uint[1]) }
  const bytes = /^bytes(\d+)$/.exec(type)
  if (bytes !== null) return { type: "bytes", size: Number(bytes[1]) }
  if (type.endsWith("]") || type in types) return `conditions on ${type} fields are not supported`
  return `conditions on ${type} are not supported`
}

type TypedDataTypes = { readonly [name: string]: ReadonlyArray<{ readonly name: string; readonly type: string }> }

/**
 * A `signTypedData` policy resolved: its verifying contract, domain separator, type and field rules, or `undefined`
 * with its problems in `out`.
 *
 * @internal
 */
export const resolveSignature = (
  policy: Extract<Policy, { readonly type: "signTypedData" }>,
  index: number,
  out: Array<Problem>
): Signature | undefined => {
  const verifier = checksum(policy.domain?.verifyingContract)
  if (verifier === undefined) {
    out.push(problem("INVALID_ADDRESS", "the domain needs a verifyingContract address", index))
    return undefined
  }
  const fields = policy.types?.[policy.primaryType]
  if (fields === undefined) {
    out.push(problem("INVALID_TYPED_DATA", `types does not define the primary type ${policy.primaryType}`, index))
    return undefined
  }

  let contentsType: string
  let domainSeparator: Hex.Hex
  try {
    contentsType = TypedData.encodeType({ primaryType: policy.primaryType, types: policy.types as TypedData.TypedData })
    domainSeparator = TypedData.domainSeparator(policy.domain)
  } catch (cause) {
    out.push(problem("INVALID_TYPED_DATA", `the typed data is invalid: ${(cause as Error).message}`, index))
    return undefined
  }

  const rules: Array<Signature["fields"][number]> = []
  for (const [field, condition] of Object.entries(policy.message ?? {})) {
    const position = fields.findIndex((parameter) => parameter.name === field)
    if (position === -1) {
      out.push(problem("UNKNOWN_ARGUMENT", `${field} is not a field of ${policy.primaryType}`, index))
      continue
    }
    const word = fieldWord(fields[position]!.type, policy.types)
    if (typeof word === "string") {
      out.push(problem("UNSUPPORTED_CONDITION", `${field}: ${word}`, index))
      continue
    }
    const comparison = compare(word, condition)
    if (typeof comparison === "string") out.push(problem("INVALID_CONDITION", `${field}: ${comparison}`, index))
    else rules.push({ field, index: position, word, comparison })
  }
  return {
    verifier,
    domainSeparator,
    contentsType,
    typeHash: Hash.keccak256(Hex.fromString(contentsType)),
    fields: rules,
    source: index
  }
}
