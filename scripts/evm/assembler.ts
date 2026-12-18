// A small EVM assembler for generated contracts: opcodes, pushes and labels in, runtime bytecode out. Labels are
// `JUMPDEST`s, label references are `PUSH2`s, and every push uses the fewest bytes (`PUSH0` for zero).

const opcodes = {
  STOP: 0x00,
  ADD: 0x01,
  MUL: 0x02,
  SUB: 0x03,
  DIV: 0x04,
  MOD: 0x06,
  LT: 0x10,
  GT: 0x11,
  EQ: 0x14,
  ISZERO: 0x15,
  AND: 0x16,
  OR: 0x17,
  XOR: 0x18,
  NOT: 0x19,
  BYTE: 0x1a,
  SHL: 0x1b,
  SHR: 0x1c,
  KECCAK256: 0x20,
  ADDRESS: 0x30,
  CALLER: 0x33,
  CALLVALUE: 0x34,
  CALLDATALOAD: 0x35,
  CALLDATASIZE: 0x36,
  CALLDATACOPY: 0x37,
  CHAINID: 0x46,
  POP: 0x50,
  MLOAD: 0x51,
  MSTORE: 0x52,
  MSTORE8: 0x53,
  SLOAD: 0x54,
  SSTORE: 0x55,
  JUMP: 0x56,
  JUMPI: 0x57,
  JUMPDEST: 0x5b,
  PUSH0: 0x5f,
  DUP1: 0x80,
  DUP2: 0x81,
  DUP3: 0x82,
  DUP4: 0x83,
  DUP5: 0x84,
  DUP6: 0x85,
  DUP7: 0x86,
  DUP8: 0x87,
  DUP9: 0x88,
  DUP10: 0x89,
  SWAP1: 0x90,
  SWAP2: 0x91,
  SWAP3: 0x92,
  SWAP4: 0x93,
  SWAP5: 0x94,
  SWAP6: 0x95,
  LOG2: 0xa2,
  RETURN: 0xf3,
  REVERT: 0xfd
} as const

/** An opcode the assembler knows. */
export type Opcode = keyof typeof opcodes

/** One element of a program: an opcode, a push, a label (a `JUMPDEST`) or a push of a label's position. */
export type Item =
  | { readonly _tag: "Op"; readonly op: Opcode }
  | { readonly _tag: "Push"; readonly value: bigint; readonly width?: number | undefined }
  | { readonly _tag: "Label"; readonly name: string }
  | { readonly _tag: "PushLabel"; readonly name: string }

/** A program: items, or nested lists of them as builders return them. */
export type Program = ReadonlyArray<Item | Program>

/** Opcodes, in order. */
export const ops = (...names: ReadonlyArray<Opcode>): Program => names.map((op) => ({ _tag: "Op", op }))

/** Pushes `value` with the fewest bytes. */
export const push = (value: bigint | number): Item => ({ _tag: "Push", value: BigInt(value) })

/**
 * Pushes `value` in exactly `width` bytes (`PUSH<width>`), so a block of code has a fixed length whatever the value.
 */
export const pushWidth = (value: bigint | number, width: number): Item => ({
  _tag: "Push",
  value: BigInt(value),
  width
})

/** A jump destination named `name`. */
export const label = (name: string): Item => ({ _tag: "Label", name })

/** Pushes the position of the label `name` (`PUSH2`). */
export const pushLabel = (name: string): Item => ({ _tag: "PushLabel", name })

const MAX = (BigInt(1) << BigInt(256)) - BigInt(1)

const flatten = (program: Program): Array<Item> =>
  program.flatMap((entry): Array<Item> => "_tag" in entry ? [entry as Item] : flatten(entry as Program))

const pushBytes = (value: bigint, width?: number): Array<number> => {
  if (value < BigInt(0) || value > MAX) throw new RangeError(`push value out of range: ${value}`)
  const bytes: Array<number> = []
  for (let rest = value; rest > BigInt(0); rest >>= BigInt(8)) bytes.unshift(Number(rest & BigInt(0xff)))
  if (width === undefined) return bytes
  if (width < 1 || width > 32 || bytes.length > width) throw new RangeError(`${value} doesn't fit PUSH${width}`)
  return [...Array<number>(width - bytes.length).fill(0), ...bytes]
}

const size = (item: Item): number => {
  switch (item._tag) {
    case "Op":
    case "Label":
      return 1
    case "Push":
      return 1 + pushBytes(item.value, item.width).length
    case "PushLabel":
      return 3
  }
}

/** The position of every label in `program`'s bytecode. */
export const layout = (program: Program): ReadonlyMap<string, number> => {
  const labels = new Map<string, number>()
  let offset = 0
  for (const item of flatten(program)) {
    if (item._tag === "Label") {
      if (labels.has(item.name)) throw new Error(`duplicate label: ${item.name}`)
      labels.set(item.name, offset)
    }
    offset += size(item)
  }
  return labels
}

/** Assembles `program` into runtime bytecode. Fails on an unknown or duplicate label. */
export const assemble = (program: Program): Uint8Array => {
  const labels = layout(program)
  const out: Array<number> = []
  for (const item of flatten(program)) {
    switch (item._tag) {
      case "Op":
        out.push(opcodes[item.op])
        break
      case "Label":
        out.push(opcodes.JUMPDEST)
        break
      case "Push": {
        const bytes = pushBytes(item.value, item.width)
        out.push(bytes.length === 0 ? opcodes.PUSH0 : 0x5f + bytes.length, ...bytes)
        break
      }
      case "PushLabel": {
        const position = labels.get(item.name)
        if (position === undefined) throw new Error(`unknown label: ${item.name}`)
        out.push(0x61, position >> 8, position & 0xff)
        break
      }
    }
  }
  return Uint8Array.from(out)
}

/** Bytecode as lower-case hex, without `0x`. */
export const toHex = (bytecode: Uint8Array): string =>
  Array.from(bytecode, (byte) => byte.toString(16).padStart(2, "0")).join("")
