import { readFile } from "node:fs/promises"
import { join } from "node:path"

/* The kit's 3D icon tiles, as stills: OG images can't run WebGL, so each tile was rendered once from the brand kit's
   IconTile (600 px, still) and lives in `public/og-tiles`. The server reads them from `public/` in dev and builds, and
   from the output's `public/` in the production image (the working directory is the output root there). */

export type TileKind =
  | "account"
  | "activity"
  | "agent"
  | "ask"
  | "biometric"
  | "chains"
  | "gas"
  | "grant"
  | "key"
  | "lanes"
  | "mark"
  | "mcp"
  | "passkey"
  | "policy"
  | "rate"
  | "revoke"
  | "sdk"
  | "sign"
  | "spend"
  | "webhook"

const cache = new Map<string, Promise<string | undefined>>()

/** An image under `public/` as a data URL, read once, or `undefined` if the file is missing. */
function publicImage(path: string): Promise<string | undefined> {
  let image = cache.get(path)
  if (image === undefined) {
    image = readFile(join(process.cwd(), "public", path))
      .then((data) => `data:image/webp;base64,${data.toString("base64")}`)
      .catch(() => undefined)
    cache.set(path, image)
  }
  return image
}

/** The tile still as a data URL, or `undefined` if the file is missing. */
export const tileImage = (kind: TileKind): Promise<string | undefined> => publicImage(`og-tiles/${kind}.webp`)

/**
 * A section page's whole background: the hero's charcoal ground (its floor and light) with the page's art blended in,
 * composed once offline into `public/og-grounds` since OG images can't blend layers.
 */
export const groundImage = (name: string): Promise<string | undefined> => publicImage(`og-grounds/${name}.webp`)

/** Which tile a docs page shows, from the words in its path; the first rule that matches wins. */
const DOCS_TILES: ReadonlyArray<readonly [RegExp, TileKind]> = [
  [/revoke/, "revoke"],
  [/passkey|webauthn/, "passkey"],
  [/spend|native-value|value-policy/, "spend"],
  [/how-often|rate-limit/, "rate"],
  [/gas|paymaster|bundler/, "gas"],
  [/signs|signature/, "sign"],
  [/erc-7715|ask-for-access/, "ask"],
  [/parallel/, "lanes"],
  [/opentelemetry|errors|track/, "activity"],
  [/multichain|chains|deployments/, "chains"],
  [/act-as-the-agent|hand-a-grant/, "agent"],
  [/grant/, "grant"],
  [/session-hook/, "webhook"],
  [/key|ecdsa/, "key"],
  [/account|eip-7702|owners|smart-sessions/, "account"],
  [/polic|calls|arguments|approvals|session/, "policy"],
  [/architecture|trust-model|audits|how-namera-works|security/, "mark"]
]

export const docsTile = (path: string): TileKind => DOCS_TILES.find(([pattern]) => pattern.test(path))?.[1] ?? "sdk"
