/* The art's materials: greyscale only. Satin black plastic for fields, brushed and polished steel for objects. */

export function SatinBlack() {
  return (
    <meshPhysicalMaterial color="#121214" metalness={0.1} roughness={0.32} clearcoat={0.4} clearcoatRoughness={0.3} />
  )
}

export function BrushedSteel() {
  return <meshPhysicalMaterial color="#9a9da3" metalness={1} roughness={0.32} />
}

export function PolishedSteel() {
  return <meshPhysicalMaterial color="#c9ccd1" metalness={1} roughness={0.12} />
}

export function DarkSteel() {
  return <meshPhysicalMaterial color="#3d3f44" metalness={1} roughness={0.26} />
}
