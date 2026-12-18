// Keccak-256 (Ethereum's) and SHAKE256 over Keccak-f[1600] unrolled over 64-bit lanes held as two 32-bit halves.
// leanSPHINCS spends almost all of its time in short Keccak calls (a key about 560,000, a signature about 75,000), and
// this permutation is several times faster than a table-driven one. The leanSPHINCS vectors check it byte for byte.

/** The round constants, each as its high then low 32 bits. */
const ROUND_CONSTANTS = Int32Array.of(
  0,
  1,
  0,
  32898,
  -2147483648,
  32906,
  -2147483648,
  -2147450880,
  0,
  32907,
  0,
  -2147483647,
  -2147483648,
  -2147450751,
  -2147483648,
  32777,
  0,
  138,
  0,
  136,
  0,
  -2147450871,
  0,
  -2147483638,
  0,
  -2147450741,
  -2147483648,
  139,
  -2147483648,
  32905,
  -2147483648,
  32771,
  -2147483648,
  32770,
  -2147483648,
  128,
  0,
  32778,
  -2147483648,
  -2147483638,
  -2147483648,
  -2147450751,
  -2147483648,
  32896,
  0,
  -2147483647,
  -2147483648,
  -2147450872
)

const permute = (state: Int32Array): void => {
  let a0h = state[1]!, a0l = state[0]!
  let a1h = state[3]!, a1l = state[2]!
  let a2h = state[5]!, a2l = state[4]!
  let a3h = state[7]!, a3l = state[6]!
  let a4h = state[9]!, a4l = state[8]!
  let a5h = state[11]!, a5l = state[10]!
  let a6h = state[13]!, a6l = state[12]!
  let a7h = state[15]!, a7l = state[14]!
  let a8h = state[17]!, a8l = state[16]!
  let a9h = state[19]!, a9l = state[18]!
  let a10h = state[21]!, a10l = state[20]!
  let a11h = state[23]!, a11l = state[22]!
  let a12h = state[25]!, a12l = state[24]!
  let a13h = state[27]!, a13l = state[26]!
  let a14h = state[29]!, a14l = state[28]!
  let a15h = state[31]!, a15l = state[30]!
  let a16h = state[33]!, a16l = state[32]!
  let a17h = state[35]!, a17l = state[34]!
  let a18h = state[37]!, a18l = state[36]!
  let a19h = state[39]!, a19l = state[38]!
  let a20h = state[41]!, a20l = state[40]!
  let a21h = state[43]!, a21l = state[42]!
  let a22h = state[45]!, a22l = state[44]!
  let a23h = state[47]!, a23l = state[46]!
  let a24h = state[49]!, a24l = state[48]!
  let c0h, c0l, c1h, c1l, c2h, c2l, c3h, c3l, c4h, c4l, dh, dl
  let b0h,
    b0l,
    b1h,
    b1l,
    b2h,
    b2l,
    b3h,
    b3l,
    b4h,
    b4l,
    b5h,
    b5l,
    b6h,
    b6l,
    b7h,
    b7l,
    b8h,
    b8l,
    b9h,
    b9l,
    b10h,
    b10l,
    b11h,
    b11l,
    b12h,
    b12l,
    b13h,
    b13l,
    b14h,
    b14l,
    b15h,
    b15l,
    b16h,
    b16l,
    b17h,
    b17l,
    b18h,
    b18l,
    b19h,
    b19l,
    b20h,
    b20l,
    b21h,
    b21l,
    b22h,
    b22l,
    b23h,
    b23l,
    b24h,
    b24l
  for (let round = 0; round < 24; round++) {
    c0h = a0h ^ a5h ^ a10h ^ a15h ^ a20h
    c0l = a0l ^ a5l ^ a10l ^ a15l ^ a20l
    c1h = a1h ^ a6h ^ a11h ^ a16h ^ a21h
    c1l = a1l ^ a6l ^ a11l ^ a16l ^ a21l
    c2h = a2h ^ a7h ^ a12h ^ a17h ^ a22h
    c2l = a2l ^ a7l ^ a12l ^ a17l ^ a22l
    c3h = a3h ^ a8h ^ a13h ^ a18h ^ a23h
    c3l = a3l ^ a8l ^ a13l ^ a18l ^ a23l
    c4h = a4h ^ a9h ^ a14h ^ a19h ^ a24h
    c4l = a4l ^ a9l ^ a14l ^ a19l ^ a24l
    dh = c4h ^ ((c1h << 1) | (c1l >>> 31))
    dl = c4l ^ ((c1l << 1) | (c1h >>> 31))
    a0h ^= dh
    a0l ^= dl
    a5h ^= dh
    a5l ^= dl
    a10h ^= dh
    a10l ^= dl
    a15h ^= dh
    a15l ^= dl
    a20h ^= dh
    a20l ^= dl
    dh = c0h ^ ((c2h << 1) | (c2l >>> 31))
    dl = c0l ^ ((c2l << 1) | (c2h >>> 31))
    a1h ^= dh
    a1l ^= dl
    a6h ^= dh
    a6l ^= dl
    a11h ^= dh
    a11l ^= dl
    a16h ^= dh
    a16l ^= dl
    a21h ^= dh
    a21l ^= dl
    dh = c1h ^ ((c3h << 1) | (c3l >>> 31))
    dl = c1l ^ ((c3l << 1) | (c3h >>> 31))
    a2h ^= dh
    a2l ^= dl
    a7h ^= dh
    a7l ^= dl
    a12h ^= dh
    a12l ^= dl
    a17h ^= dh
    a17l ^= dl
    a22h ^= dh
    a22l ^= dl
    dh = c2h ^ ((c4h << 1) | (c4l >>> 31))
    dl = c2l ^ ((c4l << 1) | (c4h >>> 31))
    a3h ^= dh
    a3l ^= dl
    a8h ^= dh
    a8l ^= dl
    a13h ^= dh
    a13l ^= dl
    a18h ^= dh
    a18l ^= dl
    a23h ^= dh
    a23l ^= dl
    dh = c3h ^ ((c0h << 1) | (c0l >>> 31))
    dl = c3l ^ ((c0l << 1) | (c0h >>> 31))
    a4h ^= dh
    a4l ^= dl
    a9h ^= dh
    a9l ^= dl
    a14h ^= dh
    a14l ^= dl
    a19h ^= dh
    a19l ^= dl
    a24h ^= dh
    a24l ^= dl
    b0h = a0h
    b0l = a0l
    b16h = (a5l << 4) | (a5h >>> 28)
    b16l = (a5h << 4) | (a5l >>> 28)
    b7h = (a10h << 3) | (a10l >>> 29)
    b7l = (a10l << 3) | (a10h >>> 29)
    b23h = (a15l << 9) | (a15h >>> 23)
    b23l = (a15h << 9) | (a15l >>> 23)
    b14h = (a20h << 18) | (a20l >>> 14)
    b14l = (a20l << 18) | (a20h >>> 14)
    b10h = (a1h << 1) | (a1l >>> 31)
    b10l = (a1l << 1) | (a1h >>> 31)
    b1h = (a6l << 12) | (a6h >>> 20)
    b1l = (a6h << 12) | (a6l >>> 20)
    b17h = (a11h << 10) | (a11l >>> 22)
    b17l = (a11l << 10) | (a11h >>> 22)
    b8h = (a16l << 13) | (a16h >>> 19)
    b8l = (a16h << 13) | (a16l >>> 19)
    b24h = (a21h << 2) | (a21l >>> 30)
    b24l = (a21l << 2) | (a21h >>> 30)
    b20h = (a2l << 30) | (a2h >>> 2)
    b20l = (a2h << 30) | (a2l >>> 2)
    b11h = (a7h << 6) | (a7l >>> 26)
    b11l = (a7l << 6) | (a7h >>> 26)
    b2h = (a12l << 11) | (a12h >>> 21)
    b2l = (a12h << 11) | (a12l >>> 21)
    b18h = (a17h << 15) | (a17l >>> 17)
    b18l = (a17l << 15) | (a17h >>> 17)
    b9h = (a22l << 29) | (a22h >>> 3)
    b9l = (a22h << 29) | (a22l >>> 3)
    b5h = (a3h << 28) | (a3l >>> 4)
    b5l = (a3l << 28) | (a3h >>> 4)
    b21h = (a8l << 23) | (a8h >>> 9)
    b21l = (a8h << 23) | (a8l >>> 9)
    b12h = (a13h << 25) | (a13l >>> 7)
    b12l = (a13l << 25) | (a13h >>> 7)
    b3h = (a18h << 21) | (a18l >>> 11)
    b3l = (a18l << 21) | (a18h >>> 11)
    b19h = (a23l << 24) | (a23h >>> 8)
    b19l = (a23h << 24) | (a23l >>> 8)
    b15h = (a4h << 27) | (a4l >>> 5)
    b15l = (a4l << 27) | (a4h >>> 5)
    b6h = (a9h << 20) | (a9l >>> 12)
    b6l = (a9l << 20) | (a9h >>> 12)
    b22h = (a14l << 7) | (a14h >>> 25)
    b22l = (a14h << 7) | (a14l >>> 25)
    b13h = (a19h << 8) | (a19l >>> 24)
    b13l = (a19l << 8) | (a19h >>> 24)
    b4h = (a24h << 14) | (a24l >>> 18)
    b4l = (a24l << 14) | (a24h >>> 18)
    a0h = b0h ^ (~b1h & b2h)
    a0l = b0l ^ (~b1l & b2l)
    a1h = b1h ^ (~b2h & b3h)
    a1l = b1l ^ (~b2l & b3l)
    a2h = b2h ^ (~b3h & b4h)
    a2l = b2l ^ (~b3l & b4l)
    a3h = b3h ^ (~b4h & b0h)
    a3l = b3l ^ (~b4l & b0l)
    a4h = b4h ^ (~b0h & b1h)
    a4l = b4l ^ (~b0l & b1l)
    a5h = b5h ^ (~b6h & b7h)
    a5l = b5l ^ (~b6l & b7l)
    a6h = b6h ^ (~b7h & b8h)
    a6l = b6l ^ (~b7l & b8l)
    a7h = b7h ^ (~b8h & b9h)
    a7l = b7l ^ (~b8l & b9l)
    a8h = b8h ^ (~b9h & b5h)
    a8l = b8l ^ (~b9l & b5l)
    a9h = b9h ^ (~b5h & b6h)
    a9l = b9l ^ (~b5l & b6l)
    a10h = b10h ^ (~b11h & b12h)
    a10l = b10l ^ (~b11l & b12l)
    a11h = b11h ^ (~b12h & b13h)
    a11l = b11l ^ (~b12l & b13l)
    a12h = b12h ^ (~b13h & b14h)
    a12l = b12l ^ (~b13l & b14l)
    a13h = b13h ^ (~b14h & b10h)
    a13l = b13l ^ (~b14l & b10l)
    a14h = b14h ^ (~b10h & b11h)
    a14l = b14l ^ (~b10l & b11l)
    a15h = b15h ^ (~b16h & b17h)
    a15l = b15l ^ (~b16l & b17l)
    a16h = b16h ^ (~b17h & b18h)
    a16l = b16l ^ (~b17l & b18l)
    a17h = b17h ^ (~b18h & b19h)
    a17l = b17l ^ (~b18l & b19l)
    a18h = b18h ^ (~b19h & b15h)
    a18l = b18l ^ (~b19l & b15l)
    a19h = b19h ^ (~b15h & b16h)
    a19l = b19l ^ (~b15l & b16l)
    a20h = b20h ^ (~b21h & b22h)
    a20l = b20l ^ (~b21l & b22l)
    a21h = b21h ^ (~b22h & b23h)
    a21l = b21l ^ (~b22l & b23l)
    a22h = b22h ^ (~b23h & b24h)
    a22l = b22l ^ (~b23l & b24l)
    a23h = b23h ^ (~b24h & b20h)
    a23l = b23l ^ (~b24l & b20l)
    a24h = b24h ^ (~b20h & b21h)
    a24l = b24l ^ (~b20l & b21l)
    a0h ^= ROUND_CONSTANTS[2 * round]!
    a0l ^= ROUND_CONSTANTS[2 * round + 1]!
  }
  state[0] = a0l
  state[1] = a0h
  state[2] = a1l
  state[3] = a1h
  state[4] = a2l
  state[5] = a2h
  state[6] = a3l
  state[7] = a3h
  state[8] = a4l
  state[9] = a4h
  state[10] = a5l
  state[11] = a5h
  state[12] = a6l
  state[13] = a6h
  state[14] = a7l
  state[15] = a7h
  state[16] = a8l
  state[17] = a8h
  state[18] = a9l
  state[19] = a9h
  state[20] = a10l
  state[21] = a10h
  state[22] = a11l
  state[23] = a11h
  state[24] = a12l
  state[25] = a12h
  state[26] = a13l
  state[27] = a13h
  state[28] = a14l
  state[29] = a14h
  state[30] = a15l
  state[31] = a15h
  state[32] = a16l
  state[33] = a16h
  state[34] = a17l
  state[35] = a17h
  state[36] = a18l
  state[37] = a18h
  state[38] = a19l
  state[39] = a19h
  state[40] = a20l
  state[41] = a20h
  state[42] = a21l
  state[43] = a21h
  state[44] = a22l
  state[45] = a22h
  state[46] = a23l
  state[47] = a23h
  state[48] = a24l
  state[49] = a24h
}

const RATE = 136
const state = new Int32Array(50)
const last = new Uint8Array(RATE)

const absorb = (bytes: Uint8Array, at: number): void => {
  for (let word = 0; word < RATE / 4; word++) {
    const i = at + 4 * word
    state[word]! ^= bytes[i]! | (bytes[i + 1]! << 8) | (bytes[i + 2]! << 16) | (bytes[i + 3]! << 24)
  }
  permute(state)
}

/** The sponge over the permutation: absorb `input` with the domain `suffix`, then squeeze `length` bytes. */
const sponge = (input: Uint8Array, suffix: number, length: number): Uint8Array => {
  state.fill(0)
  let at = 0
  for (; input.length - at >= RATE; at += RATE) absorb(input, at)
  last.fill(0)
  last.set(input.subarray(at))
  last[input.length - at]! ^= suffix
  last[RATE - 1]! ^= 0x80
  absorb(last, 0)
  const out = new Uint8Array(length)
  for (let i = 0, j = 0; i < length; i++, j++) {
    if (j === RATE) {
      permute(state)
      j = 0
    }
    out[i] = state[j >> 2]! >>> (8 * (j & 3))
  }
  return out
}

/**
 * Keccak-256 of `input` (Ethereum's padding, `0x01 … 0x80`), its first `length` bytes (at most 32).
 *
 * @internal
 */
export const keccak256 = (input: Uint8Array, length = 32): Uint8Array => sponge(input, 0x01, length)

/**
 * SHAKE256 of `input` (FIPS 202's padding, `0x1f … 0x80`), read to `length` bytes.
 *
 * @internal
 */
export const shake256 = (input: Uint8Array, length: number): Uint8Array => sponge(input, 0x1f, length)
