/**
 * Namera's motion tokens for JavaScript animation (motion/react), matching `theme.css`.
 * CSS keeps the `ease-*` and `duration-(--duration-*)` utilities; reach for these only when motion drives the value.
 */

/** Cubic-bezier curves as motion/react `ease` arrays. Same numbers as the `--ease-*` tokens. */
export const ease = {
  /** Enters and most transitions: fast out, long soft landing. */
  glide: [0.22, 1, 0.36, 1],
  /** Sheets and drawers: quick start, decisive stop. */
  swift: [0.32, 0.72, 0, 1],
  /** The press-in half of a press. */
  press: [0.3, 0, 0.5, 1],
  /** Exits: leaves fast, no landing. */
  exit: [0.55, 0, 1, 0.45]
} as const satisfies Record<string, readonly [number, number, number, number]>

/** Durations in seconds, as motion/react takes them. Same values as the `--duration-*` tokens. */
export const duration = {
  instant: 0.1,
  fast: 0.16,
  base: 0.24,
  slow: 0.42,
  enter: 0.7
} as const

/**
 * Springs for motion/react. `press` is the release after a press (the `ease-spring` overshoot), `settle` a small
 * overshoot for things that arrive (`ease-settle`), `layout` a critically damped spring for layout changes.
 */
export const springs = {
  press: { type: "spring", visualDuration: 0.3, bounce: 0.35 },
  settle: { type: "spring", visualDuration: 0.4, bounce: 0.15 },
  layout: { type: "spring", visualDuration: 0.35, bounce: 0 }
} as const
