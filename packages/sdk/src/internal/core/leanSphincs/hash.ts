import { keccak256, shake256 } from "./keccak.ts"

// leanSPHINCS's parameters, address and hash functions, as `ethereum/lean-sphincs` (commit 164608f) specifies them in
// `formal/Scheme/Spec.lean`: `leanSPHINCS:n18:h5.5.18:k16a10w16v36T340`. Every tweakable hash is
// `Trunc_18(Keccak-256(P ‖ ADRS ‖ x))` over FIPS 205's 22-byte compressed address; secrets come from SHAKE256, so the
// secret seed never enters Keccak-256.

/** The bytes of a hash value. @internal */
export const N = 18
/** The secret seed. @internal */
export const SECRET_KEY_LENGTH = 32
/** `P ‖ root`. @internal */
export const PUBLIC_KEY_LENGTH = 2 * N
/** The bytes of a message. @internal */
export const MESSAGE_LENGTH = 36
/** The hypertree's layer heights, bottom first: 28 in all. @internal */
export const LAYER_HEIGHTS: ReadonlyArray<number> = [5, 5, 18]
/** FORS: `K` trees of height `A`. @internal */
export const FORS_TREES = 16
/** @internal */
export const FORS_HEIGHT = 10
/** WOTS+C: `V` chains of `W` positions, digits summing to `T`. @internal */
export const CHAINS = 36
/** @internal */
export const CHAIN_LENGTH = 16
/** @internal */
export const TARGET_SUM = 340
/** The bytes of a signature: 5,646. @internal */
export const SIGNATURE_LENGTH = N + FORS_TREES * (FORS_HEIGHT + 1) * N +
  LAYER_HEIGHTS.reduce((bytes, height) => bytes + 4 + CHAINS * N + height * N, 0)

/**
 * A pruning profile, `b`: the signer keeps the first `2^b` leaves of the top tree. It is part of the key (it changes
 * `P ‖ root`) and bounds the signatures the key may make: 340,000 for the standard profile, 32,610,000 for the
 * automated one.
 *
 * @internal
 */
export const Profile = { standard: 10, automated: 18 } as const

/** Address types: 0 to 6 are FIPS 205's. @internal */
export const AdrsType = {
  chain: 0,
  wotsPk: 1,
  tree: 2,
  forsTree: 3,
  forsRoots: 4,
  wotsPrf: 5,
  forsPrf: 6,
  encoding: 7,
  surrogate: 8,
  keys: 9
} as const

const utf8 = (text: string) => new TextEncoder().encode(text)
const TAG = utf8("leanSPHINCS")
const CONTEXT = utf8("leanSPHINCS:n18:h5.5.18:k16a10w16v36T340")
/** FIPS 205's framing of a message under a context: `0x00 ‖ len(CONTEXT) ‖ CONTEXT`. */
const FRAME = Uint8Array.of(0x00, CONTEXT.length, ...CONTEXT)

const ADRS_LENGTH = 22
const ADRS_AT = N
const PAYLOAD_AT = N + ADRS_LENGTH

/** @internal */
export const concat = (...parts: ReadonlyArray<Uint8Array>): Uint8Array => {
  const out = new Uint8Array(parts.reduce((length, part) => length + part.length, 0))
  let at = 0
  for (const part of parts) {
    out.set(part, at)
    at += part.length
  }
  return out
}

/** `ADRSc` (FIPS 205 §11.2): layer (1) ‖ tree (8) ‖ type (1) ‖ key pair (4) ‖ word 2 (4) ‖ word 3 (4), big-endian. */
const writeAdrs = (
  view: DataView,
  at: number,
  layer: number,
  tree: number,
  type: number,
  keyPair: number,
  word2: number,
  word3: number
): void => {
  view.setUint8(at, layer)
  // The tree is 8 bytes; leanSPHINCS's trees need at most 23 bits.
  view.setUint32(at + 1, 0)
  view.setUint32(at + 5, tree)
  view.setUint8(at + 9, type)
  view.setUint32(at + 10, keyPair)
  view.setUint32(at + 14, word2)
  view.setUint32(at + 18, word3)
}

/**
 * A hasher over one key's `P ‖ ADRS ‖ payload`: the address is written in place, then the payload, so the hot loops
 * allocate only their results. Lists (a one-time key's chain ends, the FORS roots) go to a buffer of their own, so
 * hashing between `put`s doesn't clobber them.
 *
 * @internal
 */
export interface Hasher {
  readonly P: Uint8Array
  /** Sets the address for the next hash. */
  readonly adrs: (layer: number, tree: number, type: number, keyPair?: number, word2?: number, word3?: number) => void
  /** `th`: `Trunc_N(Keccak-256(P ‖ ADRS ‖ value))` over the address last set. */
  readonly th: (value: Uint8Array) => Uint8Array
  /** `th` of two children: a tree node. */
  readonly node: (left: Uint8Array, right: Uint8Array) => Uint8Array
  /** `count` secrets of `N` bytes from one SHAKE256 call over `P ‖ ADRS ‖ S`, the address last set. */
  readonly secrets: (S: Uint8Array, count: number) => Uint8Array
  /** Writes value `i` of a list for `thList`. */
  readonly put: (i: number, value: Uint8Array) => void
  /** `th` over the first `count` values written with `put`, under the address last set. */
  readonly thList: (count: number) => Uint8Array
  /** Keccak-256 of `P ‖ ADRS ‖ payload`, untruncated: WOTS+C's encoding. */
  readonly full: (payload: Uint8Array) => Uint8Array
}

/** @internal */
export const hasher = (P: Uint8Array): Hasher => {
  // The longest short payload is the encoding's `M ‖ counter` (22 bytes) or two nodes (36), or the secret seed (32).
  const short = new Uint8Array(PAYLOAD_AT + 2 * N)
  const list = new Uint8Array(PAYLOAD_AT + N * CHAINS)
  short.set(P, 0)
  list.set(P, 0)
  const view = new DataView(short.buffer)
  return {
    P,
    adrs: (layer, tree, type, keyPair = 0, word2 = 0, word3 = 0) =>
      writeAdrs(view, ADRS_AT, layer, tree, type, keyPair, word2, word3),
    th: (value) => {
      short.set(value, PAYLOAD_AT)
      return keccak256(short.subarray(0, PAYLOAD_AT + value.length), N)
    },
    node: (left, right) => {
      short.set(left, PAYLOAD_AT)
      short.set(right, PAYLOAD_AT + N)
      return keccak256(short, N)
    },
    secrets: (S, count) => shake256(concat(short.subarray(0, PAYLOAD_AT), S), count * N),
    put: (i, value) => list.set(value, PAYLOAD_AT + N * i),
    thList: (count) => {
      list.set(short.subarray(ADRS_AT, PAYLOAD_AT), ADRS_AT)
      return keccak256(list.subarray(0, PAYLOAD_AT + N * count), N)
    },
    full: (payload) => keccak256(concat(short.subarray(0, PAYLOAD_AT), payload))
  }
}

/**
 * `P` and the randomizer's secret from the secret seed `S` under profile `b`: one SHAKE256 call over
 * `TAG ‖ 0^6 ‖ b ‖ ADRS(keys) ‖ S` (the profile in `P`'s place, so each profile has its own key).
 *
 * @internal
 */
export const expand = (S: Uint8Array, b: number): { readonly P: Uint8Array; readonly prf: Uint8Array } => {
  const head = new Uint8Array(PAYLOAD_AT)
  head.set(TAG, 0)
  head[N - 1] = b
  writeAdrs(new DataView(head.buffer), ADRS_AT, 0, 0, AdrsType.keys, 0, 0, 0)
  const out = shake256(concat(head, S), N + 32)
  return { P: out.slice(0, N), prf: out.slice(N) }
}

/** The randomizer's first candidate: `Trunc_N(Keccak-256(prf ‖ P ‖ FRAME ‖ m))`. @internal */
export const firstRandomizer = (prf: Uint8Array, P: Uint8Array, message: Uint8Array): Uint8Array =>
  keccak256(concat(prf, P, FRAME, message), N)

/** The next candidate, `R + 1` modulo `2^(8N)`, in place. @internal */
export const nextRandomizer = (R: Uint8Array): void => {
  for (let i = N - 1; i >= 0; i--) {
    R[i] = (R[i]! + 1) & 0xff
    if (R[i] !== 0) return
  }
}

/**
 * `H_msg`: `Keccak-256(R ‖ P ‖ root ‖ FRAME ‖ m)`, read as the 28-bit leaf of the hypertree (the bottom layer lowest)
 * and the `K` FORS indices (`A` bits each, from the top).
 *
 * @internal
 */
export const digest = (
  R: Uint8Array,
  P: Uint8Array,
  root: Uint8Array,
  message: Uint8Array
): { readonly index: number; readonly indices: ReadonlyArray<number> } => {
  const d = keccak256(concat(R, P, root, FRAME, message))
  const indices = Array.from({ length: FORS_TREES }, (_, c) => {
    let x = 0
    for (let j = 0; j < FORS_HEIGHT; j++) {
      const bit = FORS_HEIGHT * c + j
      x = (x << 1) | ((d[bit >> 3]! >> (7 - (bit & 7))) & 1)
    }
    return x
  })
  const upper = ((d[20]! << 16) | (d[21]! << 8) | d[22]!) & 0x7fffff
  return { index: upper * 32 + (d[23]! & 0x1f), indices }
}

/** `(tree, leaf)` of the hypertree leaf `index` at `layer`. @internal */
export const position = (index: number, layer: number): { readonly tree: number; readonly leaf: number } => {
  let shift = 0
  for (let below = 0; below < layer; below++) shift += LAYER_HEIGHTS[below]!
  const height = LAYER_HEIGHTS[layer]!
  const e = Math.floor(index / 2 ** shift)
  return { tree: Math.floor(e / 2 ** height), leaf: e % 2 ** height }
}

/**
 * WOTS+C's digits of an encoding hash: `V` digits of 4 bits from the top, or `undefined` when they don't sum to `T`.
 *
 * @internal
 */
export const digitsOf = (h: Uint8Array): Uint8Array | undefined => {
  const digits = new Uint8Array(CHAINS)
  let sum = 0
  for (let i = 0; i < CHAINS; i++) {
    const digit = (h[i >> 1]! >> (i & 1 ? 0 : 4)) & 15
    digits[i] = digit
    sum += digit
  }
  return sum === TARGET_SUM ? digits : undefined
}
