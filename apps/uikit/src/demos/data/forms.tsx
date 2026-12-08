import { Badge } from "@namera-ai/ui/components/ui/badge"
import { useAppForm } from "@namera-ai/ui/forms/form"
import { Icon } from "@namera-ai/ui/icons/icon"
import { MailIcon } from "@namera-ai/ui/icons/set"
import { type ReactNode, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "TanStack Form on the kit's fields: label, description and error built in, validated as you type."
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const roles = [
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
  { value: "viewer", label: "Viewer" }
]

interface Account {
  readonly name: string
  readonly email: string
  readonly role: string
  readonly seats: number
}

function Panel(
  { title, sub, children }: { readonly title: string; readonly sub: string; readonly children: ReactNode }
) {
  return (
    <div className="grid w-[30rem] max-w-full gap-[18px] rounded-2xl bg-ink-0 p-[22px] shadow-[inset_0_0_0_1px_var(--line-2)]">
      <div className="grid gap-1">
        <span className="font-sans text-[15px] font-medium tracking-[-0.01em] text-fg-1">{title}</span>
        <span className="font-sans text-[12.5px] text-fg-3">{sub}</span>
      </div>
      <div className="-mx-[22px] h-[1px] bg-line-1" />
      {children}
    </div>
  )
}

function CreateAccountForm({ onCreated }: { readonly onCreated: (account: Account) => void }) {
  const form = useAppForm({
    defaultValues: { name: "", email: "", role: "member", seats: 5, plan: 12, newsletter: true },
    onSubmit: async ({ value }) => {
      await wait(1200)
      onCreated({ name: value.name, email: value.email, role: value.role, seats: value.seats })
    }
  })
  return (
    <form.AppForm>
      <form.Form aria-label="Create account">
        <form.AppField
          name="name"
          validators={{ onChange: ({ value }) => (value.trim().length < 2 ? "Enter your full name" : undefined) }}
        >
          {(field) => <field.TextField label="Name" placeholder="Olivia Martin" autoComplete="name" />}
        </form.AppField>
        <form.AppField
          name="email"
          validators={{
            onChange: ({ value }) => (/^\S+@\S+\.\S+$/.test(value) ? undefined : "Enter a valid email address")
          }}
        >
          {(field) => (
            <field.TextField
              label="Email"
              description="We'll send a confirmation link here."
              placeholder="olivia@example.com"
              autoComplete="email"
              leading={<Icon icon={MailIcon} />}
            />
          )}
        </form.AppField>
        <div className="grid grid-cols-2 items-start gap-4 max-sm:grid-cols-1">
          <form.AppField
            name="seats"
            validators={{ onChange: ({ value }) => (value < 1 ? "At least 1 seat" : undefined) }}
          >
            {(field) => <field.NumberField label="Seats" min={0} step={1} />}
          </form.AppField>
          <form.AppField name="role">
            {(field) => <field.SelectField label="Role" options={roles} placeholder="Select a role" />}
          </form.AppField>
        </div>
        <form.AppField name="plan">
          {(field) => (
            <field.SliderField
              label="Billing period"
              thumbLabels={["Billing period"]}
              min={1}
              max={24}
              tip={(months) => `${months} ${months === 1 ? "month" : "months"}`}
            />
          )}
        </form.AppField>
        <form.AppField name="newsletter">
          {(field) => (
            <field.SwitchField label="Product updates" description="A short email when we ship something new." />
          )}
        </form.AppField>
        <div className="flex justify-end">
          <form.SubmitButton>Create account</form.SubmitButton>
        </div>
      </form.Form>
    </form.AppForm>
  )
}

function FeedbackForm() {
  const form = useAppForm({
    defaultValues: { message: "", terms: false },
    onSubmit: () => wait(800)
  })
  return (
    <form.AppForm>
      <form.Form>
        <form.AppField
          name="message"
          validators={{
            onChange: ({ value }) => (value.trim().length < 12 ? "Write at least a sentence" : undefined)
          }}
        >
          {(field) => (
            <field.TextareaField
              label="Message"
              description="We read every message."
              placeholder="Tell us what you'd like to see next."
            />
          )}
        </form.AppField>
        <form.AppField
          name="terms"
          validators={{ onChange: ({ value }) => (value ? undefined : "Accept the terms to continue") }}
        >
          {(field) => (
            <field.CheckboxField
              label="I agree to the terms of service"
              description="You can withdraw at any time."
            />
          )}
        </form.AppField>
        <div className="flex justify-end">
          <form.SubmitButton>Send</form.SubmitButton>
        </div>
      </form.Form>
    </form.AppForm>
  )
}

export default function FormsDemo() {
  const [created, setCreated] = useState<Account | null>(null)
  return (
    <div className="grid gap-16">
      <Preview label="Create account" className="flex-col items-start">
        <Panel title="Create account" sub="Every field validates as you type">
          <CreateAccountForm onCreated={setCreated} />
        </Panel>
        {created !== null && (
          <div className="flex w-[30rem] max-w-full flex-wrap items-center gap-2 font-sans text-[12.5px] text-fg-3">
            <Badge tone="allow" dot>Account created</Badge>
            <code className="font-mono text-xs text-fg-2">
              {created.name} · {created.email} · {created.role} · {created.seats} seats
            </code>
          </div>
        )}
      </Preview>
      <Preview label="Field validators">
        <Panel title="Send feedback" sub="Field-level validators work too">
          <FeedbackForm />
        </Panel>
      </Preview>
    </div>
  )
}
