/** The chains Namera targets: the launch chains first, then the rest of the support scan (research/reports, chain
    support scan). Mono logos live at `/logos/chains/<slug>.svg`. */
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

export const chainLogo = (chain: Chain) => `/logos/chains/${chain}.svg`
