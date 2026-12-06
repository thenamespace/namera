import {
  Combobox,
  ComboboxChips,
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxStatus,
  ComboboxTrigger,
  ComboboxValueChips
} from "@namera-ai/ui/components/ui/combobox"
import { ListItemMeta } from "@namera-ai/ui/components/ui/select"
import { type AsyncOptionsContext, useAsyncOptions } from "@namera-ai/ui/hooks/use-async-options"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Type to narrow, Enter to pick. Matches underline as you type." }

const tokens = [
  { value: "usdc", label: "USDC", name: "USD Coin", address: "0x8335…2913" },
  { value: "eth", label: "ETH", name: "Ether", address: "native" },
  { value: "weth", label: "WETH", name: "Wrapped Ether", address: "0x4200…0006" },
  { value: "usdt", label: "USDT", name: "Tether USD", address: "0xfde4…0bb2" },
  { value: "cbbtc", label: "cbBTC", name: "Coinbase Wrapped BTC", address: "0xcbb7…33bf" }
]

const chains = [
  { value: "base", label: "Base", id: 8453 },
  { value: "sepolia", label: "Sepolia", id: 11155111 },
  { value: "base-sepolia", label: "Base Sepolia", id: 84532 },
  { value: "arbitrum-sepolia", label: "Arbitrum Sepolia", id: 421614 },
  { value: "op-sepolia", label: "OP Sepolia", id: 11155420 }
]

interface Agent {
  readonly value: string
  readonly label: string
  readonly signer: string
}

const agents: ReadonlyArray<Agent> = [
  { value: "trader", label: "trader.agent", signer: "0x7a3f…c91e" },
  { value: "payroll", label: "payroll.agent", signer: "0x19bd…04a2" },
  { value: "research", label: "research.agent", signer: "0xe2c0…7f13" },
  { value: "rebalancer", label: "rebalancer.agent", signer: "0x5d71…b8e9" }
]

// Stands in for the registry API: answers after a short delay and stops when the query changes.
const searchAgents = (query: string, { signal }: AsyncOptionsContext) =>
  new Promise<Array<Agent>>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim().toLowerCase()
      resolve(agents.filter((agent) => agent.label.includes(needle) || agent.signer.includes(needle)))
    }, 400)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })

function AgentSearch() {
  const results = useAsyncOptions(searchAgents, { debounce: 200, immediate: true })
  return (
    <Combobox
      items={results.items}
      filter={false}
      status={results.status}
      onQueryChange={(query) => results.setQuery(query)}
    >
      <div className="grid w-80 gap-2">
        <ComboboxLabel>Agent</ComboboxLabel>
        <ComboboxControl>
          <ComboboxInput placeholder="Search the registry" />
          <ComboboxTrigger aria-label="Show agents" />
        </ComboboxControl>
      </div>
      <ComboboxContent>
        <ComboboxStatus>
          {(state) => (state.loading ? "Searching…" : `${state.count} ${state.count === 1 ? "agent" : "agents"}`)}
        </ComboboxStatus>
        <ComboboxEmpty>
          {(state) => (state.empty && !state.loading ? `No agent matches “${state.query}”.` : null)}
        </ComboboxEmpty>
        <ComboboxList>
          {(state) =>
            (state.items as Array<Agent>).map((agent) => (
              <ComboboxItem key={agent.value} value={agent.value} label={agent.label}>
                {agent.label}
                <ListItemMeta>{agent.signer}</ListItemMeta>
              </ComboboxItem>
            ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

export default function ComboboxDemo() {
  return (
    <div className="grid gap-6">
      <Preview className="min-h-96 items-start">
        <Combobox items={tokens} defaultValue="usdc">
          <div className="grid w-80 gap-2">
            <ComboboxLabel>Token</ComboboxLabel>
            <ComboboxControl>
              <ComboboxInput placeholder="Search tokens" />
              <ComboboxClear aria-label="Clear token" />
              <ComboboxTrigger aria-label="Show tokens" />
            </ComboboxControl>
          </div>
          <ComboboxContent>
            <ComboboxEmpty>No token by that name. Paste a contract address.</ComboboxEmpty>
            <ComboboxList>
              {tokens.map((token) => (
                <ComboboxItem key={token.value} value={token.value} label={token.label} keywords={[token.name]}>
                  <span className="flex min-w-0 items-baseline gap-2">
                    <ComboboxItemText />
                    <span className="truncate text-[12.5px] text-fg-4">{token.name}</span>
                  </span>
                  <ListItemMeta>{token.address}</ListItemMeta>
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Preview>
      <Preview label="Multiple" className="min-h-96 items-start">
        <Combobox items={chains} multiple defaultValue={["base", "base-sepolia"]}>
          <div className="grid w-96 gap-2">
            <ComboboxLabel>Chains</ComboboxLabel>
            <ComboboxControl>
              <ComboboxChips>
                <ComboboxValueChips />
                <ComboboxInput placeholder="Add a chain…" />
              </ComboboxChips>
              <ComboboxTrigger aria-label="Show chains" />
            </ComboboxControl>
          </div>
          <ComboboxContent>
            <ComboboxEmpty>No chain matches.</ComboboxEmpty>
            <ComboboxList>
              {chains.map((chain) => (
                <ComboboxItem key={chain.value} value={chain.value} label={chain.label}>
                  <ComboboxItemText />
                  <ListItemMeta>{chain.id}</ListItemMeta>
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Preview>
      <Preview label="Async search" className="min-h-80 items-start">
        <AgentSearch />
      </Preview>
    </div>
  )
}
