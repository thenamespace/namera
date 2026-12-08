import type { DashboardDef } from "../dashboard.ts"
import { by, ev, kpi, trend, where } from "../query.ts"

const reads = (label?: string) => ev("agent_content_fetched", { label })

export const agents: DashboardDef = {
  key: "agents",
  name: "Agents and AI",
  description:
    "Agents and tools reading the docs as Markdown (recorded on the server), and people copying prompts for their " +
    "agents.",
  sections: [
    {
      key: "numbers",
      title: "Key numbers",
      subtitle: "Selected date range against the previous period.",
      insights: [
        {
          key: "kpi_markdown_reads",
          name: "Docs Markdown reads",
          description: "Docs pages fetched as Markdown by agents and tools.",
          query: kpi(ev("agent_content_fetched", { where: [where.is("content", "markdown")] }))
        },
        {
          key: "kpi_llms_reads",
          name: "llms.txt reads",
          description: "llms.txt and llms-full.txt fetched.",
          query: kpi(ev("agent_content_fetched", { where: [where.is("content", ["llms", "llms_full"])] }))
        },
        {
          key: "kpi_agent_setup_prompts",
          name: "Setup prompts copied for agents",
          description: "Agent setup prompts copied on the site.",
          query: kpi(ev("setup_prompt_copied"))
        },
        {
          key: "kpi_docs_prompts",
          name: "Docs prompts copied",
          description: "Docs pages' agent prompts copied.",
          query: kpi(ev("docs_prompt_copied"))
        }
      ]
    },
    {
      key: "reads",
      title: "Agent reads",
      insights: [
        {
          key: "reads_by_agent",
          name: "Agent reads per day by agent",
          description: "Markdown reads per day, by the agent family behind them.",
          query: trend({ series: [reads()], breakdown: by.event("agent"), display: "ActionsStackedBar" }),
          size: { w: 8, h: 6 }
        },
        {
          key: "reads_by_content",
          name: "Agent reads by content",
          description: "What agents read: llms.txt, llms-full.txt or a docs page as Markdown.",
          query: trend({ series: [reads()], breakdown: by.event("content"), display: "ActionsPie" }),
          size: { w: 4, h: 6 }
        },
        {
          key: "top_markdown_paths",
          name: "Top Markdown paths",
          description: "The docs pages agents read as Markdown most, and by which agent.",
          query: trend({
            series: [ev("agent_content_fetched", { where: [where.is("content", "markdown")] })],
            breakdown: [by.event("path"), by.event("agent")],
            breakdownLimit: 50,
            display: "ActionsTable"
          })
        },
        {
          key: "agent_families",
          name: "Agent families",
          description: "Share of reads by agent family over the range.",
          query: trend({ series: [reads()], breakdown: by.event("agent"), display: "ActionsBarValue" }),
          size: { w: 6, h: 6 }
        }
      ]
    },
    {
      key: "prompts",
      title: "Prompts for agents",
      insights: [
        {
          key: "prompt_copies",
          name: "Prompts copied per day",
          description: "The setup prompt and docs pages' prompts copied per day.",
          query: trend({
            series: [
              ev("setup_prompt_copied", { label: "Setup prompt" }),
              ev("docs_prompt_copied", { label: "Docs prompt" })
            ],
            display: "ActionsBar"
          })
        },
        {
          key: "setup_prompt_locations",
          name: "Setup prompt copies by location",
          description: "Where on the site the setup prompt was copied.",
          query: trend({ series: [ev("setup_prompt_copied")], breakdown: by.event("location"), display: "ActionsPie" }),
          size: { w: 6, h: 5 }
        },
        {
          key: "docs_prompt_pages",
          name: "Docs prompts by page",
          description: "Docs prompts copied by page, and whether the page has its own prompt.",
          query: trend({
            series: [ev("docs_prompt_copied")],
            breakdown: [by.event("slug"), by.event("has_page_prompt")],
            display: "ActionsTable"
          }),
          size: { w: 12, h: 6 }
        }
      ]
    }
  ]
}
