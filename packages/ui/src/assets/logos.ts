/** The chains Namera targets: the launch chains first, then the rest of the support scan (research/reports, chain
    support scan). Each has a mono logo at `chains/<slug>.svg`. */
export const CHAINS = [
  "ethereum",
  "base",
  "arbitrum-one",
  "optimism",
  "polygon",
  "avalanche",
  "binance-smart-chain",
  "unichain",
  "celo",
  "gnosis",
  "world",
  "hyper-evm",
  "mantle",
  "ink",
  "linea",
  "berachain",
  "scroll",
  "monad",
  "sonic",
  "tempo",
  "mega-eth",
  "robinhood",
  "arc",
  "plasma",
  "sei-network",
  "lisk",
  "soneium",
  "katana",
  "apechain",
  "arbitrum-nova",
  "bob",
  "mode",
  "abstract",
  "zksync",
  "fraxtal"
] as const

export type Chain = (typeof CHAINS)[number]

/** Protocols and tokens with a branded logo at `protocols/<slug>.svg`. */
export const PROTOCOLS = [
  "1inch",
  "aave",
  "compound",
  "cowswap",
  "curve",
  "ens",
  "eth",
  "euler",
  "gmx",
  "lido",
  "morpho",
  "pendle",
  "pepe",
  "uniswap",
  "usdc"
] as const

export type Protocol = (typeof PROTOCOLS)[number]

// The logos ship with the package and resolve to URLs in whichever Vite app imports them. `no-inline` keeps each one
// a file of its own: inlined, every logo would land as a data URI in the chunk of any page that shows one.
const chainUrls = import.meta.glob<string>("./chains/*.svg", {
  query: "?url&no-inline",
  import: "default",
  eager: true
})
const protocolUrls = import.meta.glob<string>("./protocols/*.svg", {
  query: "?url&no-inline",
  import: "default",
  eager: true
})

export const chainLogo = (chain: Chain): string => chainUrls[`./chains/${chain}.svg`] ?? ""

export const protocolLogo = (protocol: Protocol): string => protocolUrls[`./protocols/${protocol}.svg`] ?? ""
