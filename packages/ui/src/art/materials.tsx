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

/** Lacquered black: a deep base under a sharp clearcoat, so a large softbox reads as one broad, soft highlight. */
export function GlossBlack() {
  return <meshPhysicalMaterial color="#0d0d0f" metalness={0} roughness={0.4} clearcoat={1} clearcoatRoughness={0.22} />
}

/** Soft-touch black: no clearcoat, a wide dull sheen. */
export function MatteBlack() {
  return <meshPhysicalMaterial color="#161618" metalness={0} roughness={0.62} />
}

/** Dark gunmetal: metal with a dim base colour, between satin black and dark steel. */
export function Graphite() {
  return <meshPhysicalMaterial color="#26272b" metalness={0.85} roughness={0.34} />
}

/**
 * Clear glass with a grey tint. The path tracer's transmission turns milky white against a lit floor when the
 * tint is near white, so the colour is kept mid-grey: the glass then reads as dark and see-through.
 */
export function ClearGlass() {
  return <meshPhysicalMaterial color="#6b6e73" roughness={0.02} transmission={1} ior={1.45} />
}
