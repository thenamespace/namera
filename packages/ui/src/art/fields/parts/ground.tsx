/** The floor a field rests on: a dark, slightly glossy plane that catches the key light as a soft pool. */
export function Ground({ y = 0, color = "#0b0b0c", roughness = 0.55 }: {
  readonly y?: number
  readonly color?: string
  readonly roughness?: number
}) {
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[90, 90]} />
      <meshPhysicalMaterial color={color} roughness={roughness} metalness={0} />
    </mesh>
  )
}
