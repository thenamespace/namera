import {
  AdrsType,
  CHAIN_LENGTH,
  CHAINS,
  digest,
  digitsOf,
  expand,
  firstRandomizer,
  FORS_HEIGHT,
  FORS_TREES,
  type Hasher,
  hasher,
  LAYER_HEIGHTS,
  MESSAGE_LENGTH,
  N,
  nextRandomizer,
  position,
  Profile,
  PUBLIC_KEY_LENGTH,
  SECRET_KEY_LENGTH,
  SIGNATURE_LENGTH
} from "./hash.ts"

// leanSPHINCS's key generation, signing and verification, definition by definition from `formal/Scheme/Spec.lean`
// (ethereum/lean-sphincs, commit 164608f). The digest of a message picks a leaf of the hypertree: its FORS instance
// signs the message, and the one-time keys on the way up sign the FORS key and each tree's root, the top tree's root
// being the public key's.

const TOP = LAYER_HEIGHTS.length - 1
const TOP_HEIGHT = LAYER_HEIGHTS[TOP]!
const COUNTER_LENGTH = 4
const ATTEMPTS = 2 ** 32

/** A secret key with what signing derives from it once. */
interface Signer {
  readonly S: Uint8Array
  readonly prf: Uint8Array
  readonly b: number
  readonly hash: Hasher
  readonly publicKey: Uint8Array
  /** The kept part of the top tree: its first `2^b` leaves and the levels above them, leaves first. */
  readonly kept: ReadonlyArray<ReadonlyArray<Uint8Array>>
  /** The surrogates of the top tree above height `b`, in order. */
  readonly surrogates: ReadonlyArray<Uint8Array>
}

const be32 = (x: number): Uint8Array => {
  const out = new Uint8Array(4)
  new DataView(out.buffer).setUint32(0, x)
  return out
}

/** The ends of one-time key `(layer, tree, leaf)`'s chains: each `W - 1` steps from its secret. */
const wotsPk = (hash: Hasher, S: Uint8Array, layer: number, tree: number, leaf: number): Uint8Array => {
  hash.adrs(layer, tree, AdrsType.wotsPrf, leaf)
  const starts = hash.secrets(S, CHAINS)
  for (let i = 0; i < CHAINS; i++) {
    let value = starts.subarray(N * i, N * (i + 1))
    for (let j = 0; j < CHAIN_LENGTH - 1; j++) {
      hash.adrs(layer, tree, AdrsType.chain, leaf, i, j)
      value = hash.th(value)
    }
    hash.put(i, value)
  }
  hash.adrs(layer, tree, AdrsType.wotsPk, leaf)
  return hash.thList(CHAINS)
}

/** The levels of a tree over `leaves`, leaves first; `adrs(z, i)` addresses node `i` at height `z`. */
const merkle = (
  hash: Hasher,
  leaves: ReadonlyArray<Uint8Array>,
  adrs: (z: number, i: number) => void
): ReadonlyArray<ReadonlyArray<Uint8Array>> => {
  const levels: Array<ReadonlyArray<Uint8Array>> = [leaves]
  for (let z = 1, low = leaves; low.length > 1; z++) {
    const high: Array<Uint8Array> = []
    for (let i = 0; i < low.length / 2; i++) {
      adrs(z, i)
      high.push(hash.node(low[2 * i]!, low[2 * i + 1]!))
    }
    levels.push(high)
    low = high
  }
  return levels
}

/** The levels of tree `tree` of `layer`, over its first `2^height` one-time keys. */
const treeLevels = (hash: Hasher, S: Uint8Array, layer: number, tree: number, height: number) =>
  merkle(
    hash,
    Array.from({ length: 2 ** height }, (_, j) => wotsPk(hash, S, layer, tree, j)),
    (z, i) => hash.adrs(layer, tree, AdrsType.tree, 0, z, i)
  )

/**
 * The signer of secret seed `S` under pruning profile `b`: it keeps the first `2^b` leaves of the top tree and
 * replaces the rest of it with surrogates, so `b` changes the public key.
 *
 * @internal
 */
export const signer = (secretKey: Uint8Array, b: number = Profile.standard): Signer => {
  if (secretKey.length !== SECRET_KEY_LENGTH) {
    throw new RangeError(`a leanSPHINCS secret key is ${SECRET_KEY_LENGTH} bytes`)
  }
  const S = secretKey.slice()
  const { P, prf } = expand(S, b)
  const hash = hasher(P)
  const kept = treeLevels(hash, S, TOP, 0, b)
  const surrogates: Array<Uint8Array> = []
  if (b < TOP_HEIGHT) {
    hash.adrs(TOP, 0, AdrsType.surrogate)
    const block = hash.secrets(S, TOP_HEIGHT - b)
    for (let j = 0; j < TOP_HEIGHT - b; j++) surrogates.push(block.slice(N * j, N * (j + 1)))
  }
  let root = kept[b]![0]!
  surrogates.forEach((surrogate, j) => {
    hash.adrs(TOP, 0, AdrsType.tree, 0, b + j + 1, 0)
    root = hash.node(root, surrogate)
  })
  const publicKey = new Uint8Array(PUBLIC_KEY_LENGTH)
  publicKey.set(P, 0)
  publicKey.set(root, N)
  return { S, prf, b, hash, publicKey, kept, surrogates }
}

// Building the kept top tree is most of a key's cost, so the signers of the keys used last are kept. Stores hand
// signing a secret key per call; this keeps their keys' top trees between calls.
const recent = new Map<string, Signer>()
const RECENT_KEYS = 8

/**
 * `signer`, kept for the 8 keys used last.
 *
 * @internal
 */
export const signerOf = (secretKey: Uint8Array, b: number = Profile.standard): Signer => {
  const id = `${b}:${Array.from(secretKey, (byte) => byte.toString(16).padStart(2, "0")).join("")}`
  const found = recent.get(id) ?? signer(secretKey, b)
  recent.delete(id)
  recent.set(id, found)
  if (recent.size > RECENT_KEYS) recent.delete(recent.keys().next().value!)
  return found
}

/** The bytes a signature is written into, in order. */
const writer = (length: number) => {
  const bytes = new Uint8Array(length)
  let at = 0
  return {
    bytes,
    put: (value: Uint8Array) => {
      bytes.set(value, at)
      at += value.length
    }
  }
}

/** FORS: the openings of `indices` under bottom leaf `(tree, leaf)` into `out`, and the FORS key. */
const forsSign = (
  { S, hash }: Signer,
  tree: number,
  leaf: number,
  indices: ReadonlyArray<number>,
  out: (value: Uint8Array) => void
): Uint8Array => {
  const roots: Array<Uint8Array> = []
  for (let c = 0; c < FORS_TREES; c++) {
    hash.adrs(0, tree, AdrsType.forsPrf, leaf, 0, c << FORS_HEIGHT)
    const block = hash.secrets(S, 2 ** FORS_HEIGHT)
    const secrets = Array.from({ length: 2 ** FORS_HEIGHT }, (_, j) => block.subarray(N * j, N * (j + 1)))
    const leaves = secrets.map((secret, j) => {
      hash.adrs(0, tree, AdrsType.forsTree, leaf, 0, (c << FORS_HEIGHT) + j)
      return hash.th(secret)
    })
    const levels = merkle(
      hash,
      leaves,
      (z, i) => hash.adrs(0, tree, AdrsType.forsTree, leaf, z, (c << (FORS_HEIGHT - z)) + i)
    )
    const s = indices[c]!
    out(secrets[s]!)
    for (let z = 0; z < FORS_HEIGHT; z++) out(levels[z]![(s >> z) ^ 1]!)
    roots.push(levels[FORS_HEIGHT]![0]!)
  }
  hash.adrs(0, tree, AdrsType.forsRoots, leaf)
  roots.forEach((root, c) => hash.put(c, root))
  return hash.thList(FORS_TREES)
}

/** The digits of what one-time key `(layer, tree, leaf)` signs, `M`, under `counter`; `undefined` off the sum. */
const digitsAt = (hash: Hasher, layer: number, tree: number, leaf: number, M: Uint8Array, counter: Uint8Array) => {
  hash.adrs(layer, tree, AdrsType.encoding, leaf)
  const payload = new Uint8Array(N + COUNTER_LENGTH)
  payload.set(M, 0)
  payload.set(counter, N)
  return digitsOf(hash.full(payload))
}

/** WOTS+C: the least counter whose digits sum to `T`, then each chain's value at its digit, into `out`. */
const wotsSign = (
  { S, hash }: Signer,
  layer: number,
  tree: number,
  leaf: number,
  M: Uint8Array,
  out: (value: Uint8Array) => void
): void => {
  let counter = 0
  let digits = digitsAt(hash, layer, tree, leaf, M, be32(counter))
  while (digits === undefined) {
    // A miss within 2^32 counters has a negligible probability.
    if (++counter === ATTEMPTS) throw new Error("no leanSPHINCS counter within 2^32 attempts")
    digits = digitsAt(hash, layer, tree, leaf, M, be32(counter))
  }
  out(be32(counter))
  hash.adrs(layer, tree, AdrsType.wotsPrf, leaf)
  const starts = hash.secrets(S, CHAINS)
  for (let i = 0; i < CHAINS; i++) {
    let value = starts.subarray(N * i, N * (i + 1))
    for (let j = 0; j < digits[i]!; j++) {
      hash.adrs(layer, tree, AdrsType.chain, leaf, i, j)
      value = hash.th(value)
    }
    out(value)
  }
}

/**
 * `sign`: deterministic and stateless, a 5,646-byte signature of a 36-byte message. A key of the standard profile
 * signs at most 340,000 messages.
 *
 * @internal
 */
export const sign = (key: Signer, message: Uint8Array): Uint8Array => {
  if (message.length !== MESSAGE_LENGTH) throw new RangeError(`a leanSPHINCS message is ${MESSAGE_LENGTH} bytes`)
  const P = key.hash.P
  const root = key.publicKey.subarray(N)
  // The randomizer: the first of R0, R0 + 1, … whose leaf lands in the kept part of the top tree.
  const R = firstRandomizer(key.prf, P, message)
  let found = digest(R, P, root, message)
  for (let attempt = 1; position(found.index, TOP).leaf >= 2 ** key.b; attempt++) {
    if (attempt === ATTEMPTS) throw new Error("no leanSPHINCS randomizer within 2^32 attempts")
    nextRandomizer(R)
    found = digest(R, P, root, message)
  }
  const { index, indices } = found
  const signature = writer(SIGNATURE_LENGTH)
  signature.put(R)
  const bottom = position(index, 0)
  let M = forsSign(key, bottom.tree, bottom.leaf, indices, signature.put)
  for (let layer = 0; layer <= TOP; layer++) {
    const { tree, leaf } = position(index, layer)
    wotsSign(key, layer, tree, leaf, M, signature.put)
    if (layer < TOP) {
      // A lower tree is rebuilt.
      const height = LAYER_HEIGHTS[layer]!
      const levels = treeLevels(key.hash, key.S, layer, tree, height)
      for (let z = 0; z < height; z++) signature.put(levels[z]![(leaf >> z) ^ 1]!)
      M = levels[height]![0]!
    } else {
      for (let z = 0; z < key.b; z++) signature.put(key.kept[z]![(leaf >> z) ^ 1]!)
      key.surrogates.forEach(signature.put)
    }
  }
  return signature.bytes
}

/** The root from a leaf and its siblings; `adrs(z, i)` addresses node `i` at height `z`. */
const climb = (
  hash: Hasher,
  value: Uint8Array,
  index: number,
  path: Uint8Array,
  adrs: (z: number, i: number) => void
): Uint8Array => {
  let current = value
  for (let z = 1; z <= path.length / N; z++) {
    const sibling = path.subarray((z - 1) * N, z * N)
    adrs(z, Math.floor(index / 2 ** z))
    current = Math.floor(index / 2 ** (z - 1)) % 2 === 0 ? hash.node(current, sibling) : hash.node(sibling, current)
  }
  return current
}

/**
 * `verify`: whether `signature` signs the 36-byte `message` under `publicKey` (`P ‖ root`).
 *
 * @internal
 */
export const verify = (publicKey: Uint8Array, message: Uint8Array, signature: Uint8Array): boolean => {
  if (
    publicKey.length !== PUBLIC_KEY_LENGTH ||
    message.length !== MESSAGE_LENGTH ||
    signature.length !== SIGNATURE_LENGTH
  ) {
    return false
  }
  const P = publicKey.subarray(0, N)
  const root = publicKey.subarray(N)
  const hash = hasher(P)
  let at = 0
  const take = (length: number) => signature.subarray(at, at += length)
  const { index, indices } = digest(take(N), P, root, message)

  const bottom = position(index, 0)
  const roots: Array<Uint8Array> = []
  for (let c = 0; c < FORS_TREES; c++) {
    const s = indices[c]!
    const secret = take(N)
    hash.adrs(0, bottom.tree, AdrsType.forsTree, bottom.leaf, 0, (c << FORS_HEIGHT) + s)
    roots.push(
      climb(
        hash,
        hash.th(secret),
        s,
        take(FORS_HEIGHT * N),
        (z, i) => hash.adrs(0, bottom.tree, AdrsType.forsTree, bottom.leaf, z, (c << (FORS_HEIGHT - z)) + i)
      )
    )
  }
  hash.adrs(0, bottom.tree, AdrsType.forsRoots, bottom.leaf)
  roots.forEach((r, c) => hash.put(c, r))
  let M = hash.thList(FORS_TREES)

  for (let layer = 0; layer <= TOP; layer++) {
    const { tree, leaf } = position(index, layer)
    const digits = digitsAt(hash, layer, tree, leaf, M, take(COUNTER_LENGTH))
    if (digits === undefined) return false
    for (let i = 0; i < CHAINS; i++) {
      let value: Uint8Array = take(N)
      for (let j = digits[i]!; j < CHAIN_LENGTH - 1; j++) {
        hash.adrs(layer, tree, AdrsType.chain, leaf, i, j)
        value = hash.th(value)
      }
      hash.put(i, value)
    }
    hash.adrs(layer, tree, AdrsType.wotsPk, leaf)
    M = climb(
      hash,
      hash.thList(CHAINS),
      leaf,
      take(LAYER_HEIGHTS[layer]! * N),
      (z, i) => hash.adrs(layer, tree, AdrsType.tree, 0, z, i)
    )
  }
  return M.every((byte, i) => byte === root[i])
}

/** The message a 32-byte hash is signed as: the hash, then 4 zero bytes, as `LeanSphincsValidator` checks it. */
const messageOf = (hash: Uint8Array): Uint8Array => {
  if (hash.length !== 32) throw new RangeError("a leanSPHINCS hash to sign is 32 bytes")
  const message = new Uint8Array(MESSAGE_LENGTH)
  message.set(hash, 0)
  return message
}

/**
 * `sign` of a 32-byte hash, as the message `hash ‖ 0x00000000`.
 *
 * @internal
 */
export const signHash = (key: Signer, hash: Uint8Array): Uint8Array => sign(key, messageOf(hash))

/**
 * `verify` of a signature of a 32-byte hash, as the message `hash ‖ 0x00000000`; a hash of another length is not.
 *
 * @internal
 */
export const verifyHash = (publicKey: Uint8Array, hash: Uint8Array, signature: Uint8Array): boolean =>
  hash.length === 32 && verify(publicKey, messageOf(hash), signature)
