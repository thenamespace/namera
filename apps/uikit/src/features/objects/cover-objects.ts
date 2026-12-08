/*
 * The cover objects: Phosphor's filled icons (MIT), extruded into greyscale chrome glyphs and rendered once to stills
 * in public/cover-objects/<name>.webp, for blog covers and other editorial art on charcoal.
 */

export const COVER_OBJECT_GROUPS = {
  Security: [
    "shield-check",
    "shield-checkered",
    "shield-warning",
    "shield-star",
    "lock",
    "lock-key",
    "lock-open",
    "lock-simple",
    "key",
    "keyhole",
    "password",
    "fingerprint",
    "scan",
    "seal-check",
    "certificate",
    "identification-card",
    "signature",
    "stamp",
    "vault",
    "eye"
  ],
  Money: [
    "wallet",
    "coins",
    "coin",
    "currency-eth",
    "currency-btc",
    "currency-dollar",
    "bank",
    "piggy-bank",
    "hand-coins",
    "receipt",
    "credit-card",
    "money",
    "chart-line-up",
    "chart-bar",
    "chart-pie-slice",
    "trend-up",
    "gauge",
    "scales"
  ],
  Agents: [
    "robot",
    "brain",
    "sparkle",
    "lightning",
    "atom",
    "cpu",
    "circuitry",
    "chat-circle-dots",
    "cursor-click",
    "hand-pointing",
    "lightbulb",
    "magnifying-glass",
    "funnel",
    "sliders-horizontal",
    "toggle-right",
    "gear",
    "gear-six"
  ],
  Build: [
    "code",
    "terminal-window",
    "brackets-curly",
    "git-branch",
    "git-merge",
    "database",
    "hard-drives",
    "cloud",
    "stack",
    "cube",
    "puzzle-piece",
    "plugs",
    "plugs-connected",
    "link",
    "link-simple",
    "globe",
    "globe-hemisphere-west",
    "wifi-high",
    "broadcast",
    "infinity",
    "arrows-left-right",
    "swap",
    "arrows-clockwise"
  ],
  Moments: [
    "rocket-launch",
    "rocket",
    "fire",
    "flame",
    "star",
    "diamond",
    "crown",
    "trophy",
    "target",
    "flag-banner",
    "compass",
    "clock",
    "hourglass",
    "timer",
    "calendar-check",
    "bell",
    "bell-ringing",
    "envelope",
    "envelope-simple",
    "paper-plane-tilt",
    "megaphone",
    "check-circle",
    "checks",
    "warning",
    "prohibit",
    "x-circle",
    "users-three",
    "user-circle",
    "handshake",
    "gavel",
    "ticket",
    "qr-code",
    "book-open",
    "graduation-cap"
  ]
} as const

export type CoverObject = (typeof COVER_OBJECT_GROUPS)[keyof typeof COVER_OBJECT_GROUPS][number]

export const COVER_OBJECTS: ReadonlyArray<CoverObject> = Object.values(COVER_OBJECT_GROUPS).flat()

const svgs = import.meta.glob<string>("/node_modules/@phosphor-icons/core/assets/fill/*.svg", {
  query: "?raw",
  import: "default"
})

/** The icon's SVG source, loaded on demand. */
export function coverObjectSvg(name: CoverObject): Promise<string> {
  const load = svgs[`/node_modules/@phosphor-icons/core/assets/fill/${name}-fill.svg`]
  if (load === undefined) return Promise.reject(new Error(`No icon named ${name}`))
  return load()
}

export const coverObjectName = (name: string) => name.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())
