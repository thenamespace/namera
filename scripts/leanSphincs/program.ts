import { label, ops, type Program, push, pushLabel, pushWidth } from "../evm/assembler.ts"

// LeanSphincsValidator's runtime: a Kernel 3.3 owner validator (ERC-7579 module type 1) whose owner signs with
// leanSPHINCS as `ethereum/lean-sphincs` (commit 164608f) specifies it: `leanSPHINCS:n18:h5.5.18:k16a10w16v36T340`,
// 36-byte public keys `P ‖ root`, 36-byte messages and 5,646-byte signatures. The verification runs inline, so a user
// operation costs no call to a separate verifier.
//
// Stack comments list the stack top first. Every tweakable hash is `Trunc_18(keccak256(P ‖ ADRS ‖ x))` over memory
// laid out as P at 0x00, the 22-byte address at 0x12 and the payload from 0x28. An address is the 22 low bytes of a
// word written at 0x08, whose 10 high bytes are P's bytes 8 to 17 (`tail`), so one store rewrites it whole; the words
// at 0x20 (word 2 ‖ word 3) and the bytes at 0x23 (a chain) and 0x27 (a step) are rewritten alone. A hash result is
// kept as its whole word and read as its high 18 bytes.
//
// The structure follows ZeroDev's hand-rolled verifier (zerodevapp/kernel-7579-plugins#69, MIT, by leekt): every FORS
// tree and Merkle path inlined, the word 2 ‖ word 3 store written before the children, WOTS+C chains entered by a
// computed jump into 16-byte step blocks, the digits checked with one SWAR multiply. On top of it: the signature is
// copied into memory once per part, so every value, secret and sibling is a constant-offset `MLOAD`.

/** The signature length. */
export const SIGNATURE_LENGTH = 5646

/** Function selectors. */
export const selectors = {
  validateUserOp: 0x97003203,
  isValidSignatureWithSender: 0xf551e2ee,
  verify: 0xf2fd7e98,
  replaySafeHash: 0x219336d6,
  onInstall: 0x6d61fe70,
  onUninstall: 0x8a91b0e3,
  setPublicKey: 0xa91d58b4,
  publicKeyOf: 0x5e8af8d2,
  isInitialized: 0xd60b347f,
  isModuleType: 0xecd05961
} as const

/** `InvalidPublicKey()` and `NotInitialized(address)`. */
export const errors = { invalidPublicKey: 0xa2d0fee8, notInitialized: 0xf91bd6f1 } as const

/** `PublicKeySet(address indexed account, bytes32 seed, bytes32 root)`. */
export const PUBLIC_KEY_SET = 0x8391801ef3ad213e985c3a389e8a559b5188a17fb1745ac06e37dcfc1b253291n

/**
 * The storage namespace: an account's key is at `keccak256(account ‖ KEY_SLOT)` (its first 32 bytes) and the next
 * slot (its last 4, at the top), slots ERC-7562 associates with the account.
 */
export const KEY_SLOT = 0x5b8d8688d02cacb59b1a786ee71f8f662636f61f94ee1f58116859c2f6733b60n // keccak256("namera.lean-sphincs-validator.public-key")

/** EIP-712: `ReplaySafeHash(address account,bytes32 hash)` in the domain `("LeanSphincsValidator", "1")`. */
export const eip712 = {
  replaySafeHashTypehash: 0xae293b0dfa8741b368b121d105c26bc9e50584f69b10c570892f604a9d7bdc3fn,
  domainTypehash: 0x8b73c3c69bb8fe3d512ecc4cf759cc79239f7b179b0ffacaa9a75d522b39400fn,
  nameHash: 0x65e0bb364e4c70d57321872fec301a4fc1944bdcfb7ed2219bfd445c8c29c7a6n,
  versionHash: 0xc89efdaa54c0f20c7adf612882df0950f5a951637e0307cdcb4c672f298b8bc6n
} as const

// The parameters.
const N = 18
const FORS_TREES = 16
const FORS_HEIGHT = 10
const FORS_OPENING = (FORS_HEIGHT + 1) * N
const CHAINS = 36
const STEPS = 15
const TARGET_SUM = 340
const LAYERS: ReadonlyArray<number> = [5, 5, 18]
const WOTS_BYTES = 4 + CHAINS * N

// Address types. A chain step's is 0, so its addresses need no type bits.
const WOTS_PK = 1n
const TREE = 2n
const FORS_TREE = 3n
const FORS_ROOTS = 4n
const ENCODING = 7n
const type = (t: bigint) => t << 96n

// Memory: the hash buffer at 0x00 (P ‖ ADRS ‖ two nodes, 0x4c bytes); the list buffer at 0x60 (P ‖ ADRS ‖ up to 36
// values, the FORS roots or a one-time key's chain ends); the two answers; the key's root; the signature part being
// read (the FORS openings, then each layer's).
const LIST = 0x60
const LIST_ADRS = 0x68
const LIST_ITEMS = 0x88
const ANSWER_VALID = 0x320
const ANSWER_INVALID = 0x340
const ROOT = 0x360
const COPY = 0x380

const MASK_18 = ((1n << 144n) - 1n) << 112n
const MASK_160 = (1n << 160n) - 1n
const repeatBytes = (pattern: bigint, bytes: number, count: number) => {
  let word = 0n
  for (let i = 0; i < count; i++) word = (word << BigInt(8 * bytes)) | pattern
  return word
}
/** The low nibble of each of the digest's top 18 bytes, and the low byte of each of their 9 pairs. */
const NIBBLES = repeatBytes(0x0fn, 1, 18) << 112n
const HIGH_NIBBLES = repeatBytes(0xf0n, 1, 18) << 112n
const LANES = repeatBytes(0x00ffn, 2, 9) << 112n
/** Sums the 9 lanes (each at most 60, at bits 112 + 16k) into the top lane, bits 240 to 255. */
const SUM_LANES = repeatBytes(0x0001n, 2, 9)

/** FIPS 205's framing of a message: `0x00 ‖ 40 ‖ "leanSPHINCS:n18:h5.5.18:k16a10w16v36T340"`, 42 bytes from 0x36. */
const FRAME = [0x00, 0x28, ...new TextEncoder().encode("leanSPHINCS:n18:h5.5.18:k16a10w16v36T340")]
const word = (bytes: ReadonlyArray<number>) => bytes.reduce((w, b) => (w << 8n) | BigInt(b), 0n)
const FRAME_AT_36 = word(FRAME.slice(0, 32))
const FRAME_AT_40 = word(FRAME.slice(10, 42))

/** `[account] → [slot]`. */
const slot: Program = [
  ops("PUSH0", "MSTORE"),
  push(KEY_SLOT),
  push(0x20),
  ops("MSTORE"),
  push(0x40),
  ops("PUSH0", "KECCAK256")
]

/** `[word] →` returns the word. */
const returnWord: Program = [ops("PUSH0", "MSTORE"), push(0x20), ops("PUSH0", "RETURN")]

/** `[]` → writes the two answers the verification core returns. */
const answers = (valid: bigint, invalid: bigint): Program => [
  push(valid),
  push(ANSWER_VALID),
  ops("MSTORE"),
  push(invalid),
  push(ANSWER_INVALID),
  ops("MSTORE")
]

/** `[lengthPosition] → [signaturePosition]`, or the invalid answer when the bytes aren't a whole signature. */
const signatureAt: Program = [
  ops("DUP1", "CALLDATALOAD"),
  push(SIGNATURE_LENGTH),
  ops("EQ", "ISZERO"),
  pushLabel("invalid"),
  ops("JUMPI"),
  push(0x20),
  ops("ADD", "DUP1"),
  push(SIGNATURE_LENGTH),
  ops("ADD", "CALLDATASIZE", "LT"),
  pushLabel("invalid"),
  ops("JUMPI")
]

/**
 * `[w0, w1, …] → [P, root, …]`: the two words of a stored key (its first 32 bytes, and its last 4 at the top) as the
 * core takes them, each 18 bytes at the top of its word.
 */
const splitKey: Program = [
  ops("DUP1"),
  push(144),
  ops("SHL", "DUP3"),
  push(112),
  ops("SHR", "OR", "SWAP2", "POP"), // [w0, root]
  push(MASK_18),
  ops("AND") // [P, root]
]

/** `[account] → [w0, w1]`, or the invalid answer when the account has no key. */
const keyOf: Program = [
  slot,
  ops("DUP1"),
  push(1),
  ops("ADD", "SLOAD", "SWAP1", "SLOAD", "DUP1", "ISZERO"),
  pushLabel("invalid"),
  ops("JUMPI")
]

/** `[account, hash] → [replaySafeHash(account, hash)]`: the EIP-712 digest in this validator's domain. */
const replaySafeHash: Program = [
  push(eip712.replaySafeHashTypehash),
  ops("PUSH0", "MSTORE"),
  push(0x20),
  ops("MSTORE"),
  push(0x40),
  ops("MSTORE"),
  push(0x60),
  ops("PUSH0", "KECCAK256"), // [structHash]
  push(eip712.domainTypehash),
  push(0x60),
  ops("MSTORE"),
  push(eip712.nameHash),
  push(0x80),
  ops("MSTORE"),
  push(eip712.versionHash),
  push(0xa0),
  ops("MSTORE"),
  ops("CHAINID"),
  push(0xc0),
  ops("MSTORE"),
  ops("ADDRESS"),
  push(0xe0),
  ops("MSTORE"),
  push(0xa0),
  push(0x60),
  ops("KECCAK256"), // [domainSeparator, structHash]
  push(0x1901),
  ops("PUSH0", "MSTORE"),
  push(0x20),
  ops("MSTORE"),
  push(0x40),
  ops("MSTORE"),
  push(0x42),
  push(0x1e),
  ops("KECCAK256")
]

/**
 * One Merkle level at height `z`, `[node, index, …] → [parent, index, …]`: word 2 ‖ word 3 (`z ‖ index >> z`) is one
 * store at 0x20 of `(z << (32 + z) | index) << (192 - z)`, which is `z << 224 | index << (192 - z)` with a short
 * constant; its bits below 192 land in the payload the children overwrite;
 * the sibling is the word at `sibling`; the node is the right child when bit `z - 1` of the index is set. At the top
 * of a tree `index >> z` is the constant `top`, and the level consumes the index.
 */
const merkleLevel = (name: string, z: number, sibling: number, top?: bigint): Program => [
  top === undefined
    ? [ops("DUP2"), push(BigInt(z) << BigInt(32 + z)), ops("OR"), push(192 - z), ops("SHL")]
    : [push((BigInt(z) << 224n) | (top << 192n))],
  push(0x20),
  ops("MSTORE"),
  push(sibling),
  ops("MLOAD", "DUP3"), // [index, sibling, node, index, …]
  push(1n << BigInt(z - 1)),
  ops("AND"),
  pushLabel(name),
  ops("JUMPI", "SWAP1"),
  label(name), // [left, right, index, …]
  push(0x28),
  ops("MSTORE"),
  push(0x3a),
  ops("MSTORE"),
  top === undefined ? [] : ops("POP"),
  push(0x4c),
  ops("PUSH0", "KECCAK256")
]

/** FORS tree `c`, `[d, …] → [d, …]`: from its opened secret up to its root, written as list item `c`. */
const forsTree = (c: number): Program => {
  const at = COPY + FORS_OPENING * c
  return [
    ops("DUP1"),
    push(246 - 10 * c),
    ops("SHR"),
    c === 0 ? [] : [push(0x3ff), ops("AND"), push(c << 10), ops("OR")], // [t = c << 10 | s, d, …]
    ops("DUP1"),
    push(192),
    ops("SHL"),
    push(0x20),
    ops("MSTORE"), // word 3: the leaf's index in the whole FORS key
    push(at),
    ops("MLOAD"),
    push(0x28),
    ops("MSTORE"),
    push(0x3a),
    ops("PUSH0", "KECCAK256"), // [leaf, t, d, …]
    Array.from({ length: FORS_HEIGHT }, (_, i) =>
      merkleLevel(
        `fors${c}.${i + 1}`,
        i + 1,
        at + N * (i + 1),
        i + 1 === FORS_HEIGHT ? BigInt(c) : undefined
      )),
    push(LIST_ITEMS + N * c),
    ops("MSTORE")
  ]
}

/**
 * The 36 WOTS+C chains of a layer, a subroutine: `[even, odd, ret]`, with byte `k` of `even` and of `odd` 16 times
 * digits `2k` and `2k + 1`, the chain values at `COPY + 4 + 18i` and the chain address (type 0, word 2 and word 3
 * zero) written. Chain `i` jumps into its step blocks at `16 × digit`; each 16-byte block writes its step into the
 * address and hashes, the last block stores the chain's end as list item `i`.
 */
const chains: Program = [
  label("chains"),
  Array.from({ length: CHAINS }, (_, i): Program => {
    const at = (j: number) => `chain${i}.${j}`
    return [
      i === 0 ? [] : [push(i), push(0x23), ops("MSTORE8")], // word 2: the chain
      push(COPY + 4 + N * i),
      ops("MLOAD", i % 2 === 0 ? "DUP2" : "DUP3"),
      push(i >> 1),
      ops("BYTE"), // 16 × digit i
      pushLabel(at(0)),
      ops("ADD", "JUMP"),
      Array.from({ length: STEPS }, (_, j): Program => [
        label(at(j)),
        // 16 bytes: the pushes take the widths that make it so, at no extra gas.
        j === 0 ? [ops("PUSH0"), pushWidth(0x27, 3)] : [pushWidth(j, 1), pushWidth(0x27, 2)],
        ops("MSTORE8"),
        pushWidth(0x28, 2),
        ops("MSTORE"),
        pushWidth(0x3a, 2),
        ops("PUSH0", "KECCAK256")
      ]),
      label(at(STEPS)),
      push(LIST_ITEMS + N * i),
      ops("MSTORE")
    ]
  }),
  ops("POP", "POP", "JUMP")
]

/**
 * Hypertree layer `layer` (`height` levels), `[M, d, tail, sig] → [M', d, tail, sig]`: its one-time key's chain ends
 * from the signature of `M`, then the path to its tree's root `M'`; or the invalid answer when the digits don't sum to
 * `T`. `tree` and `leaf` are `[d] → [value]` builders.
 */
const hypertreeLayer = (layer: number, height: number, offset: number, tree: Program, leaf: Program): Program => {
  const bytes = WOTS_BYTES + N * height
  const back = `layer${layer}.chains`
  return [
    push(bytes),
    ops("DUP5"),
    push(offset),
    ops("ADD"),
    push(COPY),
    ops("CALLDATACOPY"),
    // X = tail ‖ layer ‖ tree ‖ (type) ‖ leaf: the one-time key's address without its type.
    ops("DUP3"),
    layer === 0 ? [] : [push(BigInt(layer) << 168n), ops("OR")],
    layer === 2 ? [] : [ops("DUP3"), tree, push(104), ops("SHL"), ops("OR")],
    ops("DUP3"),
    leaf,
    push(64),
    ops("SHL", "OR"), // [X, M, d, tail, sig]
    ops("DUP1"),
    push(type(ENCODING)),
    ops("OR"),
    push(0x08),
    ops("MSTORE", "SWAP1"),
    push(0x28),
    ops("MSTORE"),
    push(COPY),
    ops("MLOAD"),
    push(0x3a),
    ops("MSTORE"),
    push(0x3e),
    ops("PUSH0", "KECCAK256"), // [D, X, d, tail, sig]
    // The digits must sum to T: nibbles into bytes, pairs of bytes into 16-bit lanes, the lanes summed by a multiply.
    ops("DUP1"),
    push(NIBBLES),
    ops("AND", "DUP2"),
    push(4),
    ops("SHR"),
    push(NIBBLES),
    ops("AND", "ADD", "DUP1"),
    push(LANES),
    ops("AND", "SWAP1"),
    push(8),
    ops("SHR"),
    push(LANES),
    ops("AND", "ADD"),
    push(SUM_LANES),
    ops("MUL"),
    push(240),
    ops("SHR"),
    push(TARGET_SUM),
    ops("EQ", "ISZERO"),
    pushLabel("invalid"),
    ops("JUMPI"),
    ops("DUP2"),
    push(0x08),
    ops("MSTORE"), // the chains' address: type 0
    ops("DUP2"),
    push(type(WOTS_PK)),
    ops("OR"),
    push(LIST_ADRS),
    ops("MSTORE"),
    pushLabel(back),
    ops("SWAP1"), // [D, back, X, …]: the digits × 16, the even ones and the odd ones by byte
    ops("DUP1"),
    push(4),
    ops("SHL"),
    push(HIGH_NIBBLES),
    ops("AND", "SWAP1"),
    push(HIGH_NIBBLES),
    ops("AND"),
    pushLabel("chains"),
    ops("JUMP"),
    label(back), // [X, d, tail, sig]
    push(BigInt(LIST_ITEMS - LIST + N * CHAINS)),
    push(LIST),
    ops("KECCAK256", "SWAP1"), // [X, pk, d, tail, sig]: X → the tree's address, type 2 and key pair 0
    push(~(0xffffffffn << 64n) & ((1n << 256n) - 1n)),
    ops("AND"),
    push(type(TREE)),
    ops("OR"),
    push(0x08),
    ops("MSTORE", "DUP2"),
    leaf,
    ops("SWAP1"), // [pk, leaf, d, tail, sig]
    Array.from({ length: height }, (_, i) =>
      merkleLevel(
        `layer${layer}.${i + 1}`,
        i + 1,
        COPY + WOTS_BYTES + N * i,
        i + 1 === height ? 0n : undefined
      )) // [M', d, tail, sig]
  ]
}

/** `[d] → [tree of layer 0]` (23 bits), `[leaf of layer 0]` (5), and those of layer 1 (18 and 5). */
const tree0: Program = [push(72), ops("SHR"), push(0x7fffff), ops("AND")]
const leaf0: Program = [push(64), ops("SHR"), push(0x1f), ops("AND")]
const tree1: Program = [push(77), ops("SHR"), push(0x3ffff), ops("AND")]
const leaf1: Program = [push(72), ops("SHR"), push(0x1f), ops("AND")]

/**
 * The verification core: `[sig, P, root]`, with the signature at `sig` in calldata, the message's 36 bytes at 0x60
 * (its last 4 at the top of the word at 0x80, the rest of that word zero), and P and the root each at the top of its
 * word with the rest zero. Returns the valid or the invalid answer written beforehand; never returns to its caller.
 */
const core: Program = [
  label("verify"),
  // H_msg = keccak256(R ‖ P ‖ root ‖ FRAME ‖ m): R at 0x00, P at 0x12, the root at 0x24, FRAME at 0x36, m at 0x60.
  ops("DUP1", "CALLDATALOAD", "PUSH0", "MSTORE", "DUP2"),
  push(0x12),
  ops("MSTORE", "DUP3", "DUP1"),
  push(0x24),
  ops("MSTORE"),
  push(ROOT),
  ops("MSTORE"),
  push(FRAME_AT_36),
  push(0x36),
  ops("MSTORE"),
  push(FRAME_AT_40),
  push(0x40),
  ops("MSTORE"),
  push(0x84),
  ops("PUSH0", "KECCAK256", "SWAP3", "POP"), // [sig, P, d]
  push(FORS_TREES * FORS_OPENING),
  ops("DUP2"),
  push(N),
  ops("ADD"),
  push(COPY),
  ops("CALLDATACOPY", "SWAP1", "DUP1", "PUSH0", "MSTORE", "DUP1"),
  push(LIST),
  ops("MSTORE"),
  push(112),
  ops("SHR"),
  push(176),
  ops("SHL"), // [tail, sig, d]
  // The FORS address (type 3) and the roots' (type 4): tail ‖ layer 0 ‖ tree ‖ type ‖ leaf.
  ops("DUP3"),
  tree0,
  push(104),
  ops("SHL", "DUP2", "OR", "DUP4"),
  push(0x1fn << 64n),
  ops("AND", "OR", "DUP1"),
  push(type(FORS_TREE)),
  ops("OR"),
  push(0x08),
  ops("MSTORE"),
  push(type(FORS_ROOTS)),
  ops("OR"),
  push(LIST_ADRS),
  ops("MSTORE", "SWAP2"), // [d, sig, tail]
  Array.from({ length: FORS_TREES }, (_, c) => forsTree(c)),
  push(BigInt(LIST_ITEMS - LIST + N * FORS_TREES)),
  push(LIST),
  ops("KECCAK256", "SWAP2", "SWAP3", "SWAP2"), // [M, d, tail, sig]
  hypertreeLayer(0, LAYERS[0]!, N + FORS_TREES * FORS_OPENING, tree0, leaf0),
  hypertreeLayer(1, LAYERS[1]!, N + FORS_TREES * FORS_OPENING + WOTS_BYTES + N * LAYERS[0]!, tree1, leaf1),
  hypertreeLayer(
    2,
    LAYERS[2]!,
    N + FORS_TREES * FORS_OPENING + 2 * WOTS_BYTES + N * (LAYERS[0]! + LAYERS[1]!),
    [],
    tree1
  ),
  push(MASK_18),
  ops("AND"),
  push(ROOT),
  ops("MLOAD", "EQ", "ISZERO"),
  pushLabel("invalid"),
  ops("JUMPI"),
  push(0x20),
  push(ANSWER_VALID),
  ops("RETURN"),
  label("invalid"),
  push(0x20),
  push(ANSWER_INVALID),
  ops("RETURN"),
  chains
]

const dispatch = (
  selector: number,
  to: string
): Program => [ops("DUP1"), push(selector), ops("EQ"), pushLabel(to), ops("JUMPI")]

/** `[w0, w1] →` emits `PublicKeySet(caller, P, root)`. */
const emitPublicKeySet: Program = [
  splitKey,
  ops("PUSH0", "MSTORE"),
  push(0x20),
  ops("MSTORE", "CALLER"),
  push(PUBLIC_KEY_SET),
  push(0x40),
  ops("PUSH0", "LOG2")
]

/** `[position of a 36-byte key's bytes] → [w0, w1]`, or `InvalidPublicKey()` when its first 32 bytes are zero. */
const readKey: Program = [
  ops("DUP1"),
  push(0x20),
  ops("ADD", "CALLDATALOAD"),
  push(0xffffffffn << 224n),
  ops("AND", "SWAP1", "CALLDATALOAD", "DUP1", "ISZERO"),
  pushLabel("invalidPublicKey"),
  ops("JUMPI") // [w0, w1]
]

/** `[w0, w1] →` stores the caller's key and emits `PublicKeySet`. */
const storeKey: Program = [
  ops("CALLER"),
  slot, // [s, w0, w1]
  ops("DUP2", "DUP2", "SSTORE", "DUP3", "SWAP1"),
  push(1),
  ops("ADD", "SSTORE"),
  emitPublicKeySet,
  ops("STOP")
]

/** `[lengthPosition] → [w0, w1]` of a `bytes` argument that must be a 36-byte key. */
const keyArgument: Program = [
  ops("DUP1", "CALLDATALOAD"),
  push(36),
  ops("EQ", "ISZERO"),
  pushLabel("invalidPublicKey"),
  ops("JUMPI"),
  push(0x20),
  ops("ADD"),
  readKey
]

/** LeanSphincsValidator's runtime program. */
export const program: Program = [
  // No callvalue check: Kernel's validator interface declares these functions payable.
  ops("PUSH0", "CALLDATALOAD"),
  push(224),
  ops("SHR"),
  dispatch(selectors.validateUserOp, "validateUserOp"),
  dispatch(selectors.isValidSignatureWithSender, "isValidSignatureWithSender"),
  dispatch(selectors.verify, "verifyCall"),
  dispatch(selectors.replaySafeHash, "replaySafeHash"),
  dispatch(selectors.onInstall, "onInstall"),
  dispatch(selectors.onUninstall, "onUninstall"),
  dispatch(selectors.setPublicKey, "setPublicKey"),
  dispatch(selectors.publicKeyOf, "publicKeyOf"),
  dispatch(selectors.isInitialized, "isInitialized"),
  dispatch(selectors.isModuleType, "isModuleType"),
  label("revert"),
  ops("PUSH0", "PUSH0", "REVERT"),

  // validateUserOp(PackedUserOperation op, bytes32 userOpHash): the owner signs userOpHash ‖ 0x00000000. 0 valid,
  // 1 invalid.
  label("validateUserOp"),
  ops("POP"),
  answers(0n, 1n),
  push(0x24),
  ops("CALLDATALOAD"),
  push(0x60),
  ops("MSTORE"),
  ops("CALLER"),
  keyOf,
  splitKey, // [P, root]
  push(4),
  ops("CALLDATALOAD"),
  push(4),
  ops("ADD", "DUP1"),
  push(0x100),
  ops("ADD", "CALLDATALOAD", "ADD"), // the signature's length position
  signatureAt, // [sig, P, root]
  pushLabel("verify"),
  ops("JUMP"),

  // isValidSignatureWithSender(address sender, bytes32 hash, bytes signature): the owner signs
  // replaySafeHash(account, hash) ‖ 0x00000000, or the bare hash when the account asks for itself.
  label("isValidSignatureWithSender"),
  ops("POP"),
  answers(0x1626ba7en << 224n, 0xffffffffn << 224n),
  push(0x24),
  ops("CALLDATALOAD"), // [hash]
  push(4),
  ops("CALLDATALOAD", "CALLER", "EQ"),
  pushLabel("bareHash"),
  ops("JUMPI", "CALLER"),
  replaySafeHash,
  label("bareHash"),
  push(0x60),
  ops("MSTORE", "PUSH0"),
  push(0x80),
  ops("MSTORE", "CALLER"),
  keyOf,
  splitKey,
  push(0x44),
  ops("CALLDATALOAD"),
  push(4),
  ops("ADD"),
  signatureAt,
  pushLabel("verify"),
  ops("JUMP"),

  // verify(bytes32 P, bytes32 root, bytes32 m0, bytes32 m1, bytes signature) → bool, as ethereum/lean-sphincs's
  // reference verifier: P, the root and m1 must have their low 14, 14 and 28 bytes zero, or the answer is false.
  label("verifyCall"),
  ops("POP"),
  answers(1n, 0n),
  push(0x44),
  ops("CALLDATALOAD"),
  push(0x60),
  ops("MSTORE"),
  push(0x64),
  ops("CALLDATALOAD", "DUP1"),
  push(0x80),
  ops("MSTORE"),
  push(32),
  ops("SHL"),
  push(0x24),
  ops("CALLDATALOAD"), // [root, m1 << 32]
  push(4),
  ops("CALLDATALOAD"), // [P, root, m1 << 32]
  ops("DUP2", "DUP2", "OR"),
  push(144),
  ops("SHL", "DUP4", "OR"),
  pushLabel("invalid"),
  ops("JUMPI", "SWAP2", "POP", "SWAP1"), // [P, root]
  push(0x84),
  ops("CALLDATALOAD"),
  push(4),
  ops("ADD"),
  signatureAt,
  pushLabel("verify"),
  ops("JUMP"),

  // replaySafeHash(address account, bytes32 hash) → bytes32.
  label("replaySafeHash"),
  ops("POP"),
  push(0x24),
  ops("CALLDATALOAD"),
  push(4),
  ops("CALLDATALOAD"),
  push(MASK_160),
  ops("AND"),
  replaySafeHash,
  returnWord,

  // onInstall(bytes data): data is the 36-byte public key, its first 32 bytes not zero. Overwrites an earlier key:
  // accounts swallow onUninstall failures, so state can outlive an uninstall.
  label("onInstall"),
  ops("POP"),
  push(4),
  ops("CALLDATALOAD"),
  push(4),
  ops("ADD"),
  keyArgument,
  storeKey,

  // onUninstall(bytes): forgets the key.
  label("onUninstall"),
  ops("POP", "PUSH0", "PUSH0"),
  storeKey,

  // setPublicKey(bytes publicKey): rotates an installed account's key.
  label("setPublicKey"),
  ops("POP", "CALLER"),
  slot,
  ops("SLOAD", "ISZERO"),
  pushLabel("notInitialized"),
  ops("JUMPI"),
  push(4),
  ops("CALLDATALOAD"),
  push(4),
  ops("ADD"),
  keyArgument,
  storeKey,

  // publicKeyOf(address account) → bytes: the 36-byte key, or no bytes when the account has none.
  label("publicKeyOf"),
  ops("POP"),
  push(4),
  ops("CALLDATALOAD"),
  push(MASK_160),
  ops("AND"),
  slot,
  ops("DUP1"),
  push(1),
  ops("ADD", "SLOAD"),
  push(0x60),
  ops("MSTORE", "SLOAD", "DUP1"),
  push(0x40),
  ops("MSTORE", "ISZERO", "ISZERO"),
  push(36),
  ops("MUL"),
  push(0x20),
  ops("DUP1", "PUSH0", "MSTORE", "MSTORE"),
  push(0x80),
  ops("PUSH0", "RETURN"),

  label("isInitialized"),
  ops("POP"),
  push(4),
  ops("CALLDATALOAD"),
  push(MASK_160),
  ops("AND"),
  slot,
  ops("SLOAD", "ISZERO", "ISZERO"),
  returnWord,

  label("isModuleType"),
  ops("POP"),
  push(4),
  ops("CALLDATALOAD"),
  push(1),
  ops("EQ"),
  returnWord,

  label("invalidPublicKey"),
  push(BigInt(errors.invalidPublicKey) << 224n),
  ops("PUSH0", "MSTORE"),
  push(4),
  ops("PUSH0", "REVERT"),

  label("notInitialized"),
  push(BigInt(errors.notInitialized) << 224n),
  ops("PUSH0", "MSTORE", "CALLER"),
  push(4),
  ops("MSTORE"),
  push(0x24),
  ops("PUSH0", "REVERT"),

  core
]
