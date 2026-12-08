/*
 * Actions: named groups of events, usable as one series, funnel step, retention entity or cohort criterion. PostHog
 * ORs an action's steps.
 */
import type { EventName, PropertyFilter, PropertyOf } from "./query.ts"
import { onWeb, where } from "./query.ts"

export interface ActionStep {
  readonly event: EventName
  readonly properties: ReadonlyArray<PropertyFilter>
}

export interface ActionDef {
  readonly key: string
  readonly name: string
  readonly description: string
  readonly steps: ReadonlyArray<ActionStep>
}

const step = <E extends EventName>(event: E, ...filters: ReadonlyArray<PropertyFilter<PropertyOf<E>>>): ActionStep => ({
  event,
  properties: [onWeb, ...filters]
})

const getStarted = step("cta_clicked", where.is("cta", "get-started"))
const setupPrompt = step("setup_prompt_copied")
const installCommand = step("install_command_copied")
const docsPrompt = step("docs_prompt_copied")

export const actions: ReadonlyArray<ActionDef> = [
  {
    key: "landing_visit",
    name: "Landing page visit",
    description: "A page view of the namera.ai home page.",
    steps: [step("$pageview", where.is("page_type", "home"))]
  },
  {
    key: "docs_visit",
    name: "Docs visit",
    description: "A page view of any docs page, guides or reference.",
    steps: [step("$pageview", where.is("page_type", ["docs", "docs_reference"]))]
  },
  {
    key: "get_started_click",
    name: "Get started click",
    description: "A Get started call to action was clicked, anywhere on the site.",
    steps: [getStarted]
  },
  {
    key: "docs_engaged",
    name: "Docs engaged",
    description: "A docs reader copied a page's prompt, the page as Markdown, or a code block.",
    steps: [docsPrompt, step("docs_markdown_copied"), step("docs_code_copied")]
  },
  {
    key: "setup_prompt_copy",
    name: "Setup prompt copy",
    description: "The agent setup prompt was copied.",
    steps: [setupPrompt]
  },
  {
    key: "agent_read",
    name: "Agent read",
    description: "An agent or tool read llms.txt, llms-full.txt or a docs page as Markdown (server-side).",
    steps: [step("agent_content_fetched")]
  },
  {
    key: "docs_unhelpful",
    name: "Docs unhelpful vote",
    description: "A reader answered no to 'Was this page helpful?'.",
    steps: [step("docs_feedback_submitted", where.is("is_helpful", false))]
  },
  {
    key: "developer_activation",
    name: "Developer activation",
    description:
      "A developer took something to build with: a code block, a docs prompt, the setup prompt or the install command.",
    steps: [step("docs_code_copied"), docsPrompt, setupPrompt, installCommand]
  },
  {
    key: "conversion",
    name: "Conversion",
    description: "Any conversion: Get started clicked, the setup prompt, the install command or a docs prompt copied.",
    steps: [getStarted, setupPrompt, installCommand, docsPrompt]
  }
]
