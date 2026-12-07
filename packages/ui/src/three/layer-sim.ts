import * as THREE from "three"
import { type LayerMaterial, RIPPLES } from "./layer-materials.ts"

/* The permission-layer render's world and simulation: agents fire operations at Namera's layer, allowed ones fall
   through to the chain below and land on a chain's tile, refused ones stop at the layer. Pure state, no React. */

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
export const STREAK_LENGTH = 1.2
/** Shot speed, units per second. */
export const SHOT_SPEED = 3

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
  /** 0 free, 1 flying to the layer, 2 falling through to the chain, 3 refused. */
  state: 0 | 1 | 2 | 3
  /** Flight progress, 0..1. */
  k: number
  age: number
  readonly from: THREE.Vector3
  readonly to: THREE.Vector3
  readonly at: THREE.Vector3
  /** Travel direction. */
  readonly dir: THREE.Vector3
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
    age: 0,
    from: new THREE.Vector3(),
    to: new THREE.Vector3(),
    at: new THREE.Vector3(),
    dir: new THREE.Vector3(),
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
  streak.age = 0
  // Aim at the layer below and inwards of the agent.
  const x = THREE.MathUtils.clamp(ax * 0.4 + (Math.random() - 0.5) * 3, -NAMERA.width / 2 + 1.2, NAMERA.width / 2 - 1.2)
  const z = THREE.MathUtils.clamp(az * 0.3 + (Math.random() - 0.5) * 2.4, -NAMERA.depth / 2 + 1, NAMERA.depth / 2 - 1)
  streak.to.set(x, 0, z)
  streak.dir.subVectors(streak.to, streak.from).normalize()
  streak.at.copy(streak.from)
  const landing = events.onFire?.({ agent, allowed: streak.allowed })
  streak.tile = landing !== undefined && landing >= 0 && landing < TILES ? landing : Math.floor(Math.random() * TILES)
}

const ease = (k: number) => k * k * (3 - 2 * k)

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
    if (streak.state === 1) {
      streak.k = Math.min(1, streak.k + (SHOT_SPEED * dt) / streak.from.distanceTo(streak.to))
      streak.at.lerpVectors(streak.from, streak.to, streak.k)
      if (streak.k < 1) continue
      layer?.material.uniforms.uRipples.value[sim.ripple]?.set(streak.to.x, streak.to.z, sim.t, streak.allowed ? 0 : 1)
      sim.ripple = (sim.ripple + 1) % RIPPLES
      streak.state = streak.allowed ? 2 : 3
      if (streak.allowed) {
        streak.dir.set(0, -1, 0)
        sim.mark = 1
      }
      events.onDecision?.({ agent: streak.agent, allowed: streak.allowed })
    } else if (streak.state === 2) {
      // Fall through the glass and curve onto the chain's tile.
      const floor = CHAIN_Y + TILE_H / 2
      const y = Math.max(floor, streak.at.y - SHOT_SPEED * 0.75 * dt)
      const k = ease(Math.min(1, y / floor))
      const [tx, tz] = tileCentre(streak.tile)
      const x = THREE.MathUtils.lerp(streak.to.x, tx, k)
      const z = THREE.MathUtils.lerp(streak.to.z, tz, k)
      streak.dir.set(x - streak.at.x, y - streak.at.y, z - streak.at.z)
      if (streak.dir.lengthSq() < 1e-10) streak.dir.set(0, -1, 0)
      streak.dir.normalize()
      streak.at.set(x, y, z)
      if (y > floor) continue
      sim.heat[streak.tile] = 1
      sim.lift[streak.tile] = 1
      streak.state = 0
    } else if (streak.state === 3) {
      streak.age += dt
      if (streak.age > 0.5) streak.state = 0
    }
  }
}
