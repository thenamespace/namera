import * as THREE from "three"
import { type LayerMaterial, RIPPLES } from "./layer-materials.ts"

/* The permission-layer render's world and simulation: each operation is a thread drawn from its agent's cursor onto
   Namera's layer. An allowed one runs on through the layer to a chain's tile; a refused one is pulled back into the
   layer. Each thread's tail follows its head, so a thread is drawn in and then absorbed. Pure state, no React. */

/** Neutral light for the layers; red only for refusals. */
export const TINT = "#d8dbe4"
export const DENY = "#ef5b61"

/* Namera's permission layer, with a plate of chains below. */
export const CHAIN_Y = -2.55
export const NAMERA = { width: 12, depth: 6.2 } as const
/** The chains as a plate of tiles, one per chain: COLS × ROWS tiles of TILE, GAP apart. */
export const COLS = 7
export const ROWS = 5
export const TILE = 1.3
export const GAP = 0.16
export const TILE_H = 0.22
export const TILES = COLS * ROWS
/** Where an agent fires from when its card is hidden (x, y, z). */
export const FALLBACK_ORIGINS: ReadonlyArray<readonly [number, number, number]> = [
  [-4.4, 2.6, 1.5],
  [-2.3, 3.2, -2.4],
  [0, 3.6, -1],
  [2.4, 3.1, -2.2],
  [4.4, 2.5, 1.4]
]
/** Cards anywhere on the page fire from this depth, so their shots start in front of the layer. */
export const ORIGIN_Z = 2
/** Shots start at least this high, so they always fall onto the layer. */
export const ORIGIN_MIN_Y = 0.8
/** The stack's centre in world units, where the camera looks. */
export const STACK_CENTER_Y = -0.95
/** Operations in the air at once, at most. */
export const MAX_IN_FLIGHT = 2
export const MAX_AGENTS = 5
export const STREAKS = 24
/** Points along each drawn thread. */
export const THREAD_POINTS = 40
/** How far, as a share of its path, a thread's tail trails its head. */
export const THREAD_LENGTH = 0.5
/** Thread speed along its path, units per second. */
export const SHOT_SPEED = 3.4

/** One operation from an agent: fired, then decided when it reaches the layer. */
export interface LayerShot {
  /** Index into the agents. */
  readonly agent: number
  readonly allowed: boolean
}

/** What an agent's handler may answer when it fires: the chain tile an allowed shot lands on. */
export type LayerLanding = number | undefined

/* ---------- Simulation: agents fire operations at the layer; allowed ones land on chain ---------- */

export interface Streak {
  agent: number
  allowed: boolean
  /** 0 free, 1 drawing onto the layer, 2 running on to the chain, 3 refused. */
  state: 0 | 1 | 2 | 3
  /** Head and tail along the thread to the layer, 0..1. */
  k: number
  tail: number
  /** Head and tail along the thread from the layer to the chain tile, 0..1. */
  drop: number
  dropTail: number
  /** Seconds since the layer decided. */
  age: number
  /** The thread to the layer is a curve from the cursor (`from`) via `bend` to the layer (`to`). */
  readonly from: THREE.Vector3
  readonly bend: THREE.Vector3
  readonly to: THREE.Vector3
  /** The thread on to the chain: from `to` via `dropBend` to the tile's top (`tileAt`). */
  readonly dropBend: THREE.Vector3
  readonly tileAt: THREE.Vector3
  /** Path lengths, for even speed. */
  arcLength: number
  dropLength: number
  /** The chain tile an allowed shot lands on. */
  tile: number
}

export interface Sim {
  t: number
  ripple: number
  nextBlock: number
  prerolled: boolean
  /** When the next operation may be sent. */
  nextShot: number
  /** The agent that sent last, so the next one is someone else. */
  lastAgent: number
  readonly streaks: ReadonlyArray<Streak>
  /** Per chain tile, how lit it is after a landing (0..1). */
  readonly heat: Float32Array
  /** Per chain tile, how far it has popped up after a landing (0..1). */
  readonly lift: Float32Array
  /** How lit Namera's mark is after letting an operation through (0..1). */
  mark: number
}

export const makeSim = (): Sim => ({
  t: 0,
  ripple: 0,
  nextBlock: 0,
  prerolled: false,
  // Staggered so the agents don't fire together.
  nextShot: 0.6,
  lastAgent: -1,
  streaks: Array.from({ length: STREAKS }, () => ({
    agent: 0,
    allowed: true,
    state: 0,
    k: 0,
    tail: 0,
    drop: 0,
    dropTail: 0,
    age: 0,
    from: new THREE.Vector3(),
    bend: new THREE.Vector3(),
    to: new THREE.Vector3(),
    dropBend: new THREE.Vector3(),
    tileAt: new THREE.Vector3(),
    arcLength: 1,
    dropLength: 1,
    tile: 0
  })),
  heat: new Float32Array(TILES),
  lift: new Float32Array(TILES),
  mark: 0
})

export const tileX = (col: number) => (col - (COLS - 1) / 2) * (TILE + GAP)
export const tileZ = (row: number) => (row - (ROWS - 1) / 2) * (TILE + GAP)
/** Tile i's centre (x, z). Tiles fill from the front row backwards, so the first chains sit where the camera sees
    them best, clear of the glass. */
export const tileCentre = (i: number): readonly [number, number] => [
  tileX(i % COLS),
  tileZ(ROWS - 1 - Math.floor(i / COLS))
]

export type LayerMesh = THREE.Mesh<THREE.PlaneGeometry, LayerMaterial>

export interface Events {
  readonly onFire?: ((shot: LayerShot) => LayerLanding) | undefined
  readonly onDecision?: ((shot: LayerShot) => void) | undefined
}

/** Writes where an agent's shot starts into `out`. */
export type Origin = (agent: number, out: THREE.Vector3) => void

function fire(sim: Sim, agent: number, origin: Origin, events: Events) {
  const streak = sim.streaks.find((candidate) => candidate.state === 0)
  if (!streak) return
  origin(agent, streak.from)
  const { x: ax, z: az } = streak.from
  streak.agent = agent
  streak.allowed = Math.random() < 0.62
  streak.state = 1
  streak.k = 0
  streak.tail = 0
  streak.drop = 0
  streak.dropTail = 0
  streak.age = 0
  // Aim at the layer below and inwards of the agent.
  const x = THREE.MathUtils.clamp(
    ax * 0.65 + (Math.random() - 0.5) * 2,
    -NAMERA.width / 2 + 1.2,
    NAMERA.width / 2 - 1.2
  )
  const z = THREE.MathUtils.clamp(az * 0.3 + (Math.random() - 0.5) * 2.4, -NAMERA.depth / 2 + 1, NAMERA.depth / 2 - 1)
  streak.to.set(x, 0, z)
  // Like a connector: it drops from the cursor down the side, clear of the headline, then turns in onto the layer.
  streak.bend.set(
    THREE.MathUtils.lerp(streak.from.x, x, 0.15),
    THREE.MathUtils.lerp(streak.from.y, 0, 0.9),
    THREE.MathUtils.lerp(streak.from.z, z, 0.15)
  )
  streak.arcLength = curveLength(streak.from, streak.bend, streak.to)
  const landing = events.onFire?.({ agent, allowed: streak.allowed })
  streak.tile = landing !== undefined && landing >= 0 && landing < TILES ? landing : Math.floor(Math.random() * TILES)
  const [tx, tz] = tileCentre(streak.tile)
  const floor = CHAIN_Y + TILE_H / 2
  // Straight down through the glass, then over to the tile.
  streak.tileAt.set(tx, floor, tz)
  streak.dropBend.set(x, floor * 0.75, z)
  streak.dropLength = curveLength(streak.to, streak.dropBend, streak.tileAt)
}

/** The point at `t` on the quadratic curve from `a` via `b` to `c`, written into `out`. */
export const curveAt = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, t: number, out: THREE.Vector3) => {
  const u = 1 - t
  return out.set(
    u * u * a.x + 2 * u * t * b.x + t * t * c.x,
    u * u * a.y + 2 * u * t * b.y + t * t * c.y,
    u * u * a.z + 2 * u * t * b.z + t * t * c.z
  )
}

const LENGTH_A = new THREE.Vector3()
const LENGTH_B = new THREE.Vector3()
const curveLength = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
  let length = 0
  curveAt(a, b, c, 0, LENGTH_A)
  for (let i = 1; i <= 16; i++) {
    curveAt(a, b, c, i / 16, LENGTH_B)
    length += LENGTH_A.distanceTo(LENGTH_B)
    LENGTH_A.copy(LENGTH_B)
  }
  return Math.max(length, 0.01)
}

export function step(sim: Sim, layer: LayerMesh | null, agents: number, origin: Origin, dt: number, events: Events) {
  sim.t += dt
  for (let i = 0; i < TILES; i++) {
    sim.heat[i] = (sim.heat[i] ?? 0) * Math.exp(-dt * 1.1)
    sim.lift[i] = (sim.lift[i] ?? 0) * Math.exp(-dt * 3.5)
  }
  sim.mark *= Math.exp(-dt * 2.4)

  // The chains keep producing blocks: a tile ticks now and then.
  if (sim.t >= sim.nextBlock) {
    sim.nextBlock = sim.t + 0.3 + Math.random() * 0.4
    const tile = Math.floor(Math.random() * TILES)
    sim.heat[tile] = Math.max(sim.heat[tile] ?? 0, 0.2)
    sim.lift[tile] = Math.max(sim.lift[tile] ?? 0, 0.3)
  }

  // One operation at a time, from a random agent other than the last, and never more than two in flight.
  const inFlight = sim.streaks.reduce((n, streak) => n + (streak.state === 1 || streak.state === 2 ? 1 : 0), 0)
  if (sim.t >= sim.nextShot && inFlight < MAX_IN_FLIGHT && agents > 0) {
    sim.nextShot = sim.t + 1.6 + Math.random() * 1.6
    const pick = Math.floor(Math.random() * (agents > 1 ? agents - 1 : 1))
    const agent = agents > 1 && pick >= sim.lastAgent && sim.lastAgent >= 0 ? pick + 1 : pick
    sim.lastAgent = agent
    fire(sim, agent, origin, events)
  }

  for (const streak of sim.streaks) {
    if (streak.state === 0) continue
    const arc = (SHOT_SPEED * dt) / streak.arcLength
    if (streak.state === 1) {
      streak.k = Math.min(1, streak.k + arc)
      streak.tail = Math.max(0, streak.k - THREAD_LENGTH)
      if (streak.k < 1) continue
      layer?.material.uniforms.uRipples.value[sim.ripple]?.set(streak.to.x, streak.to.z, sim.t, streak.allowed ? 0 : 1)
      sim.ripple = (sim.ripple + 1) % RIPPLES
      streak.state = streak.allowed ? 2 : 3
      if (streak.allowed) sim.mark = 1
      events.onDecision?.({ agent: streak.agent, allowed: streak.allowed })
      continue
    }
    streak.age += dt
    // The tail catches up with the head, so the thread is absorbed into the layer.
    streak.tail = Math.min(1, streak.tail + arc * (streak.state === 3 ? 0.6 : 1))
    if (streak.state === 3) {
      if (streak.tail >= 1) streak.state = 0
      continue
    }
    const wasLanded = streak.drop >= 1
    streak.drop = Math.min(1, streak.drop + (SHOT_SPEED * 0.8 * dt) / streak.dropLength)
    streak.dropTail = Math.max(streak.dropTail, streak.drop - THREAD_LENGTH)
    if (streak.drop >= 1) streak.dropTail = Math.min(1, streak.dropTail + (SHOT_SPEED * 0.8 * dt) / streak.dropLength)
    if (streak.drop >= 1 && !wasLanded) {
      sim.heat[streak.tile] = 1
      sim.lift[streak.tile] = 1
    }
    if (streak.dropTail >= 1 && streak.tail >= 1) streak.state = 0
  }
}
