import * as Predicate from "effect/Predicate"

// Reading errors the SDK didn't make (viem's, ox's, a bundler's): their cause chain and typed fields, without
// `instanceof`, so any copy or major of those libraries works.

/**
 * `error` and the causes it wraps, outermost first, at most 16 deep.
 *
 * @internal
 */
export const causes = function*(error: unknown): Generator<unknown> {
  let current = error
  for (let depth = 0; depth < 16 && current !== undefined && current !== null; depth++) {
    yield current
    current = Predicate.hasProperty(current, "cause") ? current.cause : undefined
  }
}

/**
 * `error[key]` when it passes `guard`.
 *
 * @internal
 */
export const field = <A>(error: unknown, key: string, guard: (u: unknown) => u is A): A | undefined =>
  Predicate.hasProperty(error, key) && guard(error[key]) ? error[key] : undefined

/**
 * Whether `u` is a hex string (`0x` and hex digits).
 *
 * @internal
 */
export const isHex = (u: unknown): u is `0x${string}` => Predicate.isString(u) && /^0x[0-9a-fA-F]*$/.test(u)
