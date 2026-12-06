import { Badge } from "@namera-ai/ui/components/ui/badge"
import { useAppForm } from "@namera-ai/ui/forms/form"
import { type NewSession, NewSessionForm } from "@namera-ai/ui/forms/new-session"
import { type ReactNode, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "TanStack Form validated by Effect Schema, on Namera's fields: label, description and error built in."
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function Panel(
  { title, sub, children }: { readonly title: string; readonly sub: string; readonly children: ReactNode }
) {
  return (
    <div className="grid w-[30rem] max-w-full gap-[18px] rounded-[20px] bg-ink-1 p-[22px] shadow-[inset_0_0_0_0.75px_var(--line-2),inset_0_1px_0_rgb(255_255_255/0.05),var(--shadow-lift-2)]">
      <div className="grid gap-1">
        <span className="font-sans text-[15px] font-medium tracking-[-0.01em] text-fg-1">{title}</span>
        <span className="font-sans text-[12.5px] text-fg-3">{sub}</span>
      </div>
      <div className="-mx-[22px] h-[0.75px] bg-line-1" />
      {children}
    </div>
  )
}

function AgentNoteForm() {
  const form = useAppForm({
    defaultValues: { note: "", acknowledged: false },
    onSubmit: () => wait(800)
  })
  return (
    <form.AppForm>
      <form.Form>
        <form.AppField
          name="note"
          validators={{
            onChange: ({ value }) => (value.trim().length < 12 ? "Describe the task in a sentence" : undefined)
          }}
        >
          {(field) => (
            <field.TextareaField
              label="What should research.agent do?"
              description="The agent sees this with every request."
              placeholder="Summarise new Base governance proposals every morning."
            />
          )}
        </form.AppField>
        <form.AppField
          name="acknowledged"
          validators={{ onChange: ({ value }) => (value ? undefined : "Confirm before granting access") }}
        >
          {(field) => (
            <field.CheckboxField
              label="I understand this agent can sign on my behalf"
              description="Revoke any time from Sessions."
            />
          )}
        </form.AppField>
        <div className="flex justify-end">
          <form.SubmitButton>Save</form.SubmitButton>
        </div>
      </form.Form>
    </form.AppForm>
  )
}

export default function FormsDemo() {
  const [created, setCreated] = useState<NewSession | null>(null)
  return (
    <div className="grid gap-6">
      <Preview label="New session" className="flex-col py-10">
        <Panel title="New session" sub="Session.from(grant) · validated by Effect Schema">
          <NewSessionForm
            onSubmit={async (session) => {
              await wait(1200)
              setCreated(session)
            }}
          />
        </Panel>
        {created !== null && (
          <div className="flex w-[30rem] max-w-full flex-wrap items-center gap-2 font-sans text-[12.5px] text-fg-3">
            <Badge tone="allow" dot>Session created</Badge>
            <code className="font-mono text-xs text-fg-2">
              {created.agent.slice(0, 6)}…{created.agent.slice(-4)} · {created.dailyLimit} USDC/day ·{" "}
              {created.expiryDays}d · {created.chains.join(", ")}
            </code>
          </div>
        )}
      </Preview>
      <Preview label="Field validators" className="py-10">
        <Panel title="Agent instructions" sub="Field-level validators work too">
          <AgentNoteForm />
        </Panel>
      </Preview>
    </div>
  )
}
