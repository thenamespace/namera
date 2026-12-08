import { RoundedBox } from "@react-three/drei"
import { type ComponentType, useMemo } from "react"
import * as THREE from "three"
import { Glyph, LitGlyph } from "./glyph.tsx"
import { Chrome, Glass, Gunmetal, Lit } from "./materials.tsx"
import {
  arcShape,
  bubbleShape,
  checkShape,
  chevronShape,
  circle,
  dropShape,
  keyShape,
  linkShape,
  lockBodyShape,
  markShapes,
  nibShape,
  plugShape,
  ringShape,
  rrect,
  shieldShape,
  slashBar,
  slashShape,
  sparkShape,
  ticketShape
} from "./shapes.tsx"
import { Glow } from "./sprites.tsx"

/*
 * Each object fits a ~1.7 unit box, faces +Z, and is built from the same four parts:
 * smoked-glass faces, an iridescent chrome bevel, one lit inlay in the tint, and a glow sprite
 * behind that inlay. The tile applies the shared three-quarter rest angle.
 */

export interface ObjectProps {
  readonly tint: string
}

const chromeFace = { face: <Chrome attach="material-0" />, edge: <Chrome attach="material-1" /> }

function Key({ tint }: ObjectProps) {
  const shapes = useMemo(() => keyShape(), [])
  return (
    <group rotation-z={0.6} scale={0.98}>
      <Glyph shapes={shapes} tint={tint} depth={0.18} bevel={0.07} />
      <mesh position={[-0.48, 0, 0]}>
        <circleGeometry args={[0.24, 48]} />
        <Lit tint={tint} intensity={4} />
      </mesh>
      <Glow tint={tint} size={1.1} opacity={0.75} position={[-0.48, 0, 0.2]} />
    </group>
  )
}

function Shield({ tint }: ObjectProps) {
  const body = useMemo(() => shieldShape(), [])
  const check = useMemo(() => checkShape(), [])
  return (
    <group scale={0.96}>
      <Glyph shapes={body} tint={tint} depth={0.2} bevel={0.09} />
      <Glow tint={tint} size={1.3} opacity={0.6} position-z={0.19} />
      <LitGlyph shapes={check} tint={tint} intensity={4} depth={0.05} bevel={0.025} position={[0, 0.02, 0.2]} />
    </group>
  )
}

const COIN_STACK: ReadonlyArray<readonly [number, number]> = [[-0.05, -0.36], [0.06, -0.1], [-0.01, 0.16]]

function Coins({ tint }: ObjectProps) {
  const disc = useMemo(() => [circle(0.56)], [])
  const ring = useMemo(() => ringShape(0.4, 0.34), [])
  return (
    <group rotation={[0.62, 0, 0.1]} position-y={-0.02} scale={1.05}>
      {COIN_STACK.map(([x, y], i) => (
        <Glyph
          key={y}
          shapes={disc}
          tint={tint}
          glow={i === 2 ? 1 : 0.4}
          depth={0.1}
          bevel={0.06}
          position={[x, y, 0]}
          rotation-x={-Math.PI / 2}
        />
      ))}
      <LitGlyph
        shapes={ring}
        tint={tint}
        intensity={4}
        depth={0.02}
        bevel={0.01}
        position={[-0.01, 0.27, 0]}
        rotation-x={-Math.PI / 2}
      />
      <Glow tint={tint} size={1.4} opacity={0.5} position={[0, 0.3, 0.1]} rotation-x={-0.62} />
    </group>
  )
}

function Revoke({ tint }: ObjectProps) {
  const ring = useMemo(() => ringShape(0.8, 0.57), [])
  const slash = useMemo(() => slashShape(0.57, 0.17), [])
  return (
    <group scale={0.98}>
      <Glyph shapes={ring} tint={tint} depth={0.22} bevel={0.08} />
      <Glow tint={tint} size={1.5} opacity={0.55} position-z={0.12} />
      <LitGlyph shapes={slash} tint={tint} intensity={4} depth={0.08} bevel={0.035} rotation-z={-Math.PI / 4} />
    </group>
  )
}

function Lock({ tint }: ObjectProps) {
  const body = useMemo(() => lockBodyShape(), [])
  return (
    <group position-y={0.06} scale={0.94}>
      <Glyph shapes={body} tint={tint} depth={0.3} bevel={0.08} position-y={-0.3} />
      <mesh position={[0, -0.38, 0]}>
        <circleGeometry args={[0.24, 40]} />
        <Lit tint={tint} intensity={4.5} />
      </mesh>
      <Glow tint={tint} size={0.95} opacity={0.75} position={[0, -0.38, 0.24]} />
      <mesh position={[0, 0.36, 0]}>
        <torusGeometry args={[0.38, 0.085, 40, 96, Math.PI]} />
        <Chrome />
      </mesh>
      {[-0.38, 0.38].map((x) => (
        <mesh key={x} position={[x, 0.26, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.2, 40]} />
          <Chrome />
        </mesh>
      ))}
    </group>
  )
}

const VAULT_CELLS: ReadonlyArray<readonly [number, number, number]> = [-1, 0, 1].flatMap((x) =>
  [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => [x, y, z] as const))
)

/** Smart account: a 3×3×3 vault of rounded cells, one corner cell lit. */
function Vault({ tint }: ObjectProps) {
  const s = 0.32
  const g = 0.04
  return (
    <group rotation={[0.5, -0.42, 0]} scale={0.98}>
      <Glow tint={tint} size={1.5} opacity={0.55} position={[0.4, 0.4, 0.5]} />
      {VAULT_CELLS.map(([x, y, z]) => {
        const lit = x === 1 && y === 1 && z === 1
        const dim = (x + y + z + 3) % 2 === 0
        return (
          <RoundedBox
            key={`${x}${y}${z}`}
            args={[s, s, s]}
            radius={0.06}
            smoothness={5}
            position={[x * (s + g), y * (s + g), z * (s + g)]}
          >
            {lit ?
              <Lit tint={tint} intensity={3.4} /> :
              <Gunmetal tone={dim ? "#1c1c22" : "#33333b"} rough={dim ? 0.2 : 0.36} film={0.5} />}
          </RoundedBox>
        )
      })}
    </group>
  )
}

function Spark({ tint }: ObjectProps) {
  const big = useMemo(() => sparkShape(0.88, 0.15), [])
  const core = useMemo(() => sparkShape(0.36, 0.07), [])
  const small = useMemo(() => sparkShape(0.28, 0.05), [])
  return (
    <group>
      <Glyph shapes={big} tint={tint} depth={0.16} bevel={0.09} position={[-0.1, -0.08, 0]} />
      <Glow tint={tint} size={1.3} opacity={0.7} position={[-0.1, -0.08, 0.18]} />
      <LitGlyph shapes={core} tint={tint} intensity={4.5} depth={0.04} bevel={0.02} position={[-0.1, -0.08, 0.17]} />
      <Glyph shapes={small} depth={0.08} bevel={0.04} position={[0.62, 0.62, 0.1]} {...chromeFace} />
    </group>
  )
}

function Ticket({ tint }: ObjectProps) {
  const shapes = useMemo(() => ticketShape(), [])
  const strip = useMemo(() => [rrect(0.82, 0.1, 0.05)], [])
  const strip2 = useMemo(() => [rrect(0.54, 0.08, 0.04)], [])
  return (
    <group rotation-z={-0.14}>
      <Glyph shapes={shapes} tint={tint} depth={0.12} bevel={0.05} />
      <Glow tint={tint} size={1.2} opacity={0.5} position={[0.24, 0.14, 0.14]} />
      <LitGlyph shapes={strip} tint={tint} intensity={4} depth={0.02} bevel={0.012} position={[0.24, 0.16, 0.12]} />
      <LitGlyph
        shapes={strip2}
        tint="#ffffff"
        intensity={0.7}
        depth={0.02}
        bevel={0.012}
        position={[0.1, -0.06, 0.12]}
      />
      <LitGlyph
        shapes={strip2}
        tint="#ffffff"
        intensity={0.35}
        depth={0.02}
        bevel={0.012}
        position={[0.03, -0.24, 0.12]}
        scale-x={0.6}
      />
    </group>
  )
}

/** The Namera mark as one smoked-glass silhouette; only the small right square carries light. */
function MarkObject({ tint }: ObjectProps) {
  const [body, dot] = useMemo(() => {
    const { bars, main } = markShapes()
    return [[main, ...bars.slice(0, 3)], bars.slice(3)]
  }, [])
  return (
    <group scale={1.4}>
      <Glyph shapes={body} tint={tint} glow={1.6} depth={0.26} bevel={0.025} center={false} />
      <LitGlyph shapes={dot} tint={tint} intensity={3.4} depth={0.26} bevel={0.025} center={false} />
      <Glow tint={tint} size={0.9} opacity={0.6} position={[0.54, 0, 0.12]} />
    </group>
  )
}

function Ask({ tint }: ObjectProps) {
  const bubble = useMemo(() => bubbleShape(), [])
  const spark = useMemo(() => sparkShape(0.3, 0.06), [])
  return (
    <group>
      <Glyph shapes={bubble} tint={tint} depth={0.16} bevel={0.08} />
      <Glow tint={tint} size={1.1} opacity={0.65} position={[0, 0.1, 0.18]} />
      <LitGlyph shapes={spark} tint={tint} intensity={4.5} depth={0.04} bevel={0.02} position={[0, 0.1, 0.17]} />
    </group>
  )
}

function Drop({ tint }: ObjectProps) {
  const shapes = useMemo(() => dropShape(), [])
  const inner = useMemo(
    () => shapes.map((drop) => new THREE.Shape(drop.getPoints(64).map((v) => v.multiplyScalar(0.36)))),
    [shapes]
  )
  return (
    <group scale={0.92}>
      <Glyph shapes={shapes} tint={tint} depth={0.22} bevel={0.13} />
      <Glow tint={tint} size={1.1} opacity={0.6} position={[0, -0.16, 0.24]} />
      <LitGlyph shapes={inner} tint={tint} intensity={4} depth={0.03} bevel={0.02} position={[0, -0.16, 0.23]} />
    </group>
  )
}

function CodeMark({ tint }: ObjectProps) {
  const left = useMemo(() => chevronShape(1), [])
  const right = useMemo(() => chevronShape(-1), [])
  const slash = useMemo(() => slashBar(), [])
  return (
    <group scale={0.98}>
      <Glyph shapes={left} tint={tint} depth={0.18} bevel={0.06} position-x={-0.5} />
      <Glyph shapes={right} tint={tint} depth={0.18} bevel={0.06} position-x={0.5} />
      <Glow tint={tint} size={1.3} opacity={0.6} position-z={0.1} />
      <LitGlyph shapes={slash} tint={tint} intensity={4} depth={0.08} bevel={0.03} />
    </group>
  )
}

function Chains({ tint }: ObjectProps) {
  const link = useMemo(() => linkShape(1.1, 0.58, 0.15), [])
  return (
    <group rotation-z={-0.62} scale={1.02}>
      <Glyph shapes={link} tint={tint} depth={0.1} bevel={0.05} position-x={-0.36} />
      <Glyph shapes={link} depth={0.1} bevel={0.05} position-x={0.36} rotation-x={Math.PI / 2} {...chromeFace} />
      <Glow tint={tint} size={1} opacity={0.55} position={[0, 0, 0.15]} />
      <mesh position={[0.07, 0, 0.09]}>
        <sphereGeometry args={[0.07, 32, 32]} />
        <Lit tint={tint} intensity={4} />
      </mesh>
    </group>
  )
}

const PULSE: ReadonlyArray<readonly [number, number]> = [
  [-0.62, 0.12],
  [-0.3, 0.12],
  [-0.18, 0.4],
  [-0.04, -0.12],
  [0.1, 0.26],
  [0.2, 0.12],
  [0.62, 0.12]
]

function Ledger({ tint }: ObjectProps) {
  const card = useMemo(() => [rrect(1.62, 1.18, 0.2)], [])
  const row = useMemo(() => [rrect(0.62, 0.07, 0.035)], [])
  const pulse = useMemo(
    () => new THREE.CatmullRomCurve3(PULSE.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "catmullrom", 0.05),
    []
  )
  return (
    <group rotation-z={-0.06}>
      <Glyph shapes={card} tint={tint} depth={0.1} bevel={0.05} />
      <Glow tint={tint} size={1.4} opacity={0.5} position={[0, 0.16, 0.12]} />
      <mesh position-z={0.11}>
        <tubeGeometry args={[pulse, 160, 0.03, 16]} />
        <Lit tint={tint} intensity={4.2} />
      </mesh>
      <LitGlyph shapes={row} tint="#ffffff" intensity={0.6} depth={0.015} bevel={0.01} position={[-0.3, -0.28, 0.1]} />
      <LitGlyph
        shapes={row}
        tint="#ffffff"
        intensity={0.3}
        depth={0.015}
        bevel={0.01}
        position={[-0.4, -0.42, 0.1]}
        scale-x={0.7}
      />
    </group>
  )
}

const HOURGLASS_POSTS: ReadonlyArray<readonly [number, number]> = [[-0.46, -0.46], [0.46, -0.46], [-0.46, 0.46], [
  0.46,
  0.46
]]

function Hourglass({ tint }: ObjectProps) {
  const profile = useMemo(() => {
    const points: Array<THREE.Vector2> = []
    for (let i = 0; i <= 48; i++) {
      const t = i / 48
      const r = 0.08 + 0.38 * Math.pow(Math.abs(Math.sin((t - 0.5) * Math.PI)), 0.85)
      points.push(new THREE.Vector2(r, -0.6 + t * 1.2))
    }
    return points
  }, [])
  return (
    <group rotation-z={0.22} scale={0.9}>
      <mesh position-y={-0.36}>
        <coneGeometry args={[0.32, 0.24, 64]} />
        <Lit tint={tint} intensity={3.4} />
      </mesh>
      <mesh position-y={0.2} rotation-x={Math.PI}>
        <coneGeometry args={[0.16, 0.14, 48]} />
        <Lit tint={tint} intensity={2.4} />
      </mesh>
      <mesh position-y={-0.1}>
        <cylinderGeometry args={[0.012, 0.012, 0.38, 8]} />
        <Lit tint={tint} intensity={4} />
      </mesh>
      <Glow tint={tint} size={1.2} opacity={0.55} position={[0, -0.3, 0.4]} />
      <mesh>
        <latheGeometry args={[profile, 96]} />
        <Glass />
      </mesh>
      {[0.68, -0.68].map((y) => (
        <RoundedBox key={y} args={[1.12, 0.12, 1.12]} radius={0.05} smoothness={5} position-y={y}>
          <Chrome />
        </RoundedBox>
      ))}
      {HOURGLASS_POSTS.map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0, z]}>
          <cylinderGeometry args={[0.035, 0.035, 1.26, 16]} />
          <Chrome />
        </mesh>
      ))}
    </group>
  )
}

function Plug({ tint }: ObjectProps) {
  const shapes = useMemo(() => plugShape(), [])
  const cable = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.62, 0),
        new THREE.Vector3(0, -0.9, 0.02),
        new THREE.Vector3(0.36, -1.02, -0.06),
        new THREE.Vector3(0.86, -0.92, -0.16)
      ]),
    []
  )
  return (
    <group rotation-z={-0.38} position={[-0.06, 0.14, 0]} scale={0.94}>
      <Glyph shapes={shapes} tint={tint} depth={0.34} bevel={0.08} />
      {[-0.18, 0.18].map((x) => (
        <RoundedBox key={x} args={[0.11, 0.36, 0.11]} radius={0.03} smoothness={4} position={[x, 0.62, 0]}>
          <Chrome />
        </RoundedBox>
      ))}
      <mesh position={[0, 0.08, 0.26]}>
        <circleGeometry args={[0.08, 32]} />
        <Lit tint={tint} intensity={5} />
      </mesh>
      <Glow tint={tint} size={0.8} opacity={0.8} position={[0, 0.08, 0.28]} />
      <mesh>
        <tubeGeometry args={[cable, 64, 0.055, 20]} />
        <Chrome tone="#8d9099" rough={0.22} />
      </mesh>
    </group>
  )
}

const P = Math.PI
// Concentric arches open at the bottom, a couple broken, like a print's core: [radius, from, to, lit].
const RIDGES: ReadonlyArray<readonly [number, number, number, boolean]> = [
  [0.14, -0.3 * P, 1.3 * P, true],
  [0.32, -0.2 * P, 0.55 * P, false],
  [0.32, 0.68 * P, 1.2 * P, false],
  [0.5, -0.12 * P, 1.12 * P, false],
  [0.68, -0.04 * P, 0.38 * P, false],
  [0.68, 0.5 * P, 1.04 * P, false]
]

/** Biometric owner: fingerprint ridges, the middle ridge lit. */
function Fingerprint({ tint }: ObjectProps) {
  const ridges = useMemo(
    () => RIDGES.map(([r, a0, a1, lit]) => ({ key: `${r}${a0}`, shapes: [arcShape(r, 0.1, a0, a1)], lit })),
    []
  )
  return (
    <group scale={1.08} position-y={-0.12}>
      <Glow tint={tint} size={1.3} opacity={0.6} position-z={0.1} />
      {ridges.map(({ key, lit, shapes }, i) =>
        lit ?
          <LitGlyph key={key} shapes={shapes} tint={tint} intensity={4} depth={0.08} bevel={0.03} center={false} /> :
          (
            <Glyph
              key={key}
              shapes={shapes}
              depth={0.1}
              bevel={0.035}
              center={false}
              position-z={-0.01 * i}
              {...chromeFace}
            />
          )
      )}
    </group>
  )
}

const BELL_PROFILE: ReadonlyArray<readonly [number, number]> = [
  [0, 0.6],
  [0.1, 0.59],
  [0.2, 0.52],
  [0.28, 0.36],
  [0.33, 0.12],
  [0.38, -0.12],
  [0.47, -0.3],
  [0.62, -0.4],
  [0.66, -0.46],
  [0.6, -0.48],
  [0.4, -0.44],
  [0, -0.42]
]

/** Webhook: a bell with a lit clapper and two signal arcs. */
function Bell({ tint }: ObjectProps) {
  const profile = useMemo(() => BELL_PROFILE.map(([x, y]) => new THREE.Vector2(x, y)), [])
  const waveR = useMemo(() => [arcShape(0.86, 0.07, -0.42, 0.42)], [])
  const waveL = useMemo(() => [arcShape(0.86, 0.07, Math.PI - 0.42, Math.PI + 0.42)], [])
  return (
    <group position-y={0.06} scale={1.02}>
      <mesh rotation-x={0.12}>
        <latheGeometry args={[profile, 96]} />
        <Gunmetal tone="#5a5b66" rough={0.22} film={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh position-y={0.66}>
        <sphereGeometry args={[0.08, 32, 32]} />
        <Chrome />
      </mesh>
      <mesh position={[0, -0.58, 0.04]}>
        <sphereGeometry args={[0.13, 40, 40]} />
        <Lit tint={tint} intensity={4} />
      </mesh>
      <Glow tint={tint} size={1.1} opacity={0.75} position={[0, -0.56, 0.3]} />
      <LitGlyph shapes={waveR} tint={tint} intensity={3} depth={0.04} bevel={0.02} center={false} position-y={0.02} />
      <LitGlyph shapes={waveL} tint={tint} intensity={3} depth={0.04} bevel={0.02} center={false} position-y={0.02} />
    </group>
  )
}

// [lane y, operation x, light level]
const LANES: ReadonlyArray<readonly [number, number, number]> = [[0.44, 0.42, 4], [0, -0.28, 2.6], [-0.44, 0.12, 1.6]]

/** Nonce lanes: parallel tracks, each carrying its own lit operation. */
function Lanes({ tint }: ObjectProps) {
  const lane = useMemo(() => [rrect(1.66, 0.34, 0.17)], [])
  const dot = useMemo(() => [rrect(0.3, 0.12, 0.06)], [])
  return (
    <group rotation-z={-0.04}>
      {LANES.map(([y, x, k], i) => (
        <group key={y} position={[0, y, -i * 0.02]}>
          <Glyph shapes={lane} tint={tint} glow={0.6} depth={0.1} bevel={0.05} />
          <Glow tint={tint} size={0.8} opacity={0.18 * k} position={[x, 0, 0.12]} />
          <LitGlyph shapes={dot} tint={tint} intensity={k} depth={0.03} bevel={0.015} position={[x, 0, 0.11]} />
        </group>
      ))}
    </group>
  )
}

/** Signature: a pen nib with a lit slit, finishing a lit stroke. */
function Nib({ tint }: ObjectProps) {
  const nib = useMemo(() => nibShape(), [])
  const slit = useMemo(() => [rrect(0.035, 0.74, 0.017, 0, -0.38)], [])
  const stroke = useMemo(() => {
    const points: Array<THREE.Vector3> = []
    for (let i = 0; i <= 40; i++) {
      const t = i / 40
      points.push(
        new THREE.Vector3(
          -1.02 + t * 0.8,
          -0.56 + Math.sin(t * Math.PI * 2.4) * 0.11 * (1 - t * 0.5),
          Math.sin(t * Math.PI) * 0.06
        )
      )
    }
    return new THREE.CatmullRomCurve3(points)
  }, [])
  return (
    <group position={[0.1, 0.06, 0]}>
      <group rotation-z={-0.55} position={[0.22, 0.28, 0]} scale={0.86}>
        <Glyph shapes={nib} tint={tint} depth={0.14} bevel={0.07} center={false} />
        <LitGlyph
          shapes={slit}
          tint={tint}
          intensity={4}
          depth={0.02}
          bevel={0.01}
          center={false}
          position-z={0.13}
        />
      </group>
      <mesh>
        <tubeGeometry args={[stroke, 160, 0.036, 16]} />
        <Lit tint={tint} intensity={3.6} />
      </mesh>
      <Glow tint={tint} size={1.2} opacity={0.5} position={[-0.6, -0.52, 0.1]} />
    </group>
  )
}

/** Every rendered object, in the order the set is shown. */
export const OBJECT_KINDS = [
  "key",
  "policy",
  "spend",
  "revoke",
  "passkey",
  "account",
  "agent",
  "grant",
  "mark",
  "ask",
  "gas",
  "sdk",
  "chains",
  "activity",
  "rate",
  "mcp",
  "biometric",
  "webhook",
  "lanes",
  "sign"
] as const

export type ObjectKind = typeof OBJECT_KINDS[number]

export interface ObjectEntry {
  readonly component: ComponentType<ObjectProps>
  /** Display name of the idea the object stands for. */
  readonly name: string
  /** The object's light colour. */
  readonly tint: string
}

export const OBJECTS: Readonly<Record<ObjectKind, ObjectEntry>> = {
  key: { component: Key, name: "Session key", tint: "#8f7dff" },
  policy: { component: Shield, name: "Policy", tint: "#46d9c8" },
  spend: { component: Coins, name: "Spend limit", tint: "#3ddc97" },
  revoke: { component: Revoke, name: "Revoke", tint: "#ff6166" },
  passkey: { component: Lock, name: "Passkey", tint: "#4aa3ff" },
  account: { component: Vault, name: "Smart account", tint: "#8f7dff" },
  agent: { component: Spark, name: "Agent", tint: "#b49bff" },
  grant: { component: Ticket, name: "Grant", tint: "#46d9c8" },
  mark: { component: MarkObject, name: "Namera", tint: "#aab4ff" },
  ask: { component: Ask, name: "Ask", tint: "#8f7dff" },
  gas: { component: Drop, name: "Gas", tint: "#f5b74e" },
  sdk: { component: CodeMark, name: "SDK", tint: "#4aa3ff" },
  chains: { component: Chains, name: "Multichain", tint: "#46d9c8" },
  activity: { component: Ledger, name: "Activity", tint: "#3ddc97" },
  rate: { component: Hourglass, name: "Rate limit", tint: "#f5b74e" },
  mcp: { component: Plug, name: "MCP", tint: "#8f7dff" },
  biometric: { component: Fingerprint, name: "Biometric", tint: "#4aa3ff" },
  webhook: { component: Bell, name: "Webhook", tint: "#f5b74e" },
  lanes: { component: Lanes, name: "Nonce lanes", tint: "#46d9c8" },
  sign: { component: Nib, name: "Signature", tint: "#b49bff" }
}
