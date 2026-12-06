import { type HTMLMotionProps, motion, stagger, type Variants } from "motion/react"
import { useReducedMotion } from "../hooks/use-reduced-motion.ts"
import { duration, ease } from "../lib/motion.ts"

// A delay set on a child replaces its group's stagger, so it is only set when asked for.
const delayed = (delay: number | undefined) => delay === undefined ? {} : { delay }

/* Rise 8px out of a 4px blur on `ease-glide`. Under reduced motion: a short fade, nothing moves. */
const full: Variants = {
  hidden: { opacity: 0, y: 8, filter: "blur(4px)" },
  shown: (delay: number | undefined) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: duration.slow, ease: ease.glide, ...delayed(delay) }
  })
}

const reduced: Variants = {
  hidden: { opacity: 0 },
  shown: (delay: number | undefined) => ({ opacity: 1, transition: { duration: duration.fast, ...delayed(delay) } })
}

interface Trigger {
  /** Play when scrolled into view (once) rather than on mount. */
  readonly inView?: boolean
  /** Seconds before it starts. */
  readonly delay?: number
}

const trigger = (inView: boolean | undefined) =>
  inView === true
    ? { whileInView: "shown", viewport: { once: true, margin: "0px 0px -10% 0px" } }
    : { animate: "shown" }

export interface RevealProps extends Omit<HTMLMotionProps<"div">, "initial" | "animate" | "variants">, Trigger {}

/** Enters one block: rises out of a soft blur. Inside a `RevealGroup` it takes its turn in the stagger. */
export function Reveal({ inView, delay, ...props }: RevealProps) {
  const variants = useReducedMotion() ? reduced : full
  return (
    <motion.div
      data-slot="reveal"
      variants={variants}
      custom={delay}
      initial="hidden"
      {...trigger(inView)}
      {...props}
    />
  )
}

export interface RevealGroupProps extends Omit<HTMLMotionProps<"div">, "initial" | "animate" | "variants">, Trigger {
  /** Seconds between children. */
  readonly step?: number
}

/** Staggers its `RevealItem` children in reading order. */
export function RevealGroup({ inView, delay = 0, step = 0.06, ...props }: RevealGroupProps) {
  const variants: Variants = {
    hidden: {},
    shown: { transition: { delayChildren: stagger(step, { startDelay: delay }) } }
  }
  return <motion.div data-slot="reveal-group" variants={variants} initial="hidden" {...trigger(inView)} {...props} />
}

export interface RevealItemProps extends Omit<HTMLMotionProps<"div">, "initial" | "animate" | "variants"> {}

/** One child of a `RevealGroup`; the group decides when it plays. */
export function RevealItem(props: RevealItemProps) {
  const variants = useReducedMotion() ? reduced : full
  return <motion.div data-slot="reveal-item" variants={variants} {...props} />
}
