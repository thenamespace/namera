import Coin from "./coin.tsx"
import type { ArtObjectMeta } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Coin stack", group: "Money", rotation: [0.3, -0.25, 0] }

const SCALE = 0.66
const PITCH = 0.146 * SCALE
/** Each coin's drift off the stack's axis and its turn, fixed so the still is the same every render. */
const DRIFT = [
  [0, 0, 0.2],
  [0.012, -0.008, 1.3],
  [-0.01, 0.006, 2.1],
  [0.016, 0.01, 0.7],
  [-0.004, -0.014, 2.9],
  [0.01, 0.004, 1.8]
] as const

/** A stack of six milled coins, each a touch off true, and one more leaning back against its front, face up to the light. */
export default function CoinStack() {
  return (
    <group position={[-0.2, -0.34, 0]}>
      {DRIFT.map(([x, z, turn], i) => (
        <group key={turn} position={[x, PITCH / 2 + i * PITCH, z]} rotation={[-Math.PI / 2, 0, turn]} scale={SCALE}>
          <Coin />
        </group>
      ))}
      <group position={[0.42, 0.3, 0.3]} rotation={[-0.3, 0.1, -0.12]} scale={SCALE * 0.9}>
        <Coin />
      </group>
    </group>
  )
}
