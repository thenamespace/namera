import * as Schema from "effect/Schema"
import { Icon } from "../icons/icon.tsx"
import { WalletIcon } from "../icons/set.tsx"
import { decodeSubmit, schemaValidator, useAppForm } from "./form.tsx"

export const sessionChains = [
  { value: "base", label: "Base" },
  { value: "sepolia", label: "Sepolia" },
  { value: "base-sepolia", label: "Base Sepolia" },
  { value: "arbitrum-sepolia", label: "Arbitrum Sepolia" },
  { value: "op-sepolia", label: "OP Sepolia" }
] as const

/** The most a session may spend a day, in USDC. */
export const maxDailyLimit = 10_000

/** A new agent session: who signs, how much it may spend, for how long and where. */
export const NewSession = Schema.Struct({
  agent: Schema.Trim.check(
    Schema.isPattern(/^0x[0-9a-fA-F]{40}$/, { message: "Enter the agent's 0x address (40 hex characters)" })
  ),
  dailyLimit: Schema.Number.annotate({ message: "Enter a daily limit" }).check(
    Schema.isGreaterThan(0, { message: "Set a limit above 0 USDC" }),
    Schema.isLessThanOrEqualTo(maxDailyLimit, { message: "A session can spend at most 10,000 USDC a day" })
  ),
  expiryDays: Schema.Int.check(
    Schema.isBetween({ minimum: 1, maximum: 90 }, { message: "Sessions last 1 to 90 days" })
  ),
  chains: Schema.Array(Schema.Literals(sessionChains.map((chain) => chain.value))).check(
    Schema.isMinLength(1, { message: "Pick at least one chain" })
  ),
  requirePasskey: Schema.Boolean
})

export type NewSession = typeof NewSession.Type

const defaultValues: typeof NewSession.Encoded = {
  agent: "",
  dailyLimit: 250,
  expiryDays: 7,
  chains: ["base"],
  requirePasskey: true
}

export interface NewSessionFormProps {
  /** Runs with the decoded session once every field is valid; return a promise to keep the button pending. */
  readonly onSubmit: (session: NewSession) => Promise<void> | void
}

/** The "New session" form: Effect Schema validation through TanStack Form, on Namera's fields. */
export function NewSessionForm({ onSubmit }: NewSessionFormProps) {
  const form = useAppForm({
    defaultValues,
    validators: { onChange: schemaValidator(NewSession) },
    onSubmit: decodeSubmit(NewSession, onSubmit)
  })
  return (
    <form.AppForm>
      <form.Form aria-label="New session">
        <form.AppField name="agent">
          {(field) => (
            <field.TextField
              label="Agent address"
              description="The key that signs for the agent."
              placeholder="0x…"
              autoComplete="off"
              spellCheck={false}
              className="[&_input]:font-mono [&_input]:text-[13px] [&_input]:tracking-normal"
              leading={<Icon icon={WalletIcon} />}
            />
          )}
        </form.AppField>
        <div className="grid grid-cols-2 items-start gap-4 max-sm:grid-cols-1">
          <form.AppField name="dailyLimit">
            {(field) => <field.NumberField label="Daily limit (USDC)" min={0} step={50} />}
          </form.AppField>
          <form.AppField name="chains">
            {(field) => (
              <field.SelectField label="Chains" options={sessionChains} multiple placeholder="Select chains" />
            )}
          </form.AppField>
        </div>
        <form.AppField name="expiryDays">
          {(field) => (
            <field.SliderField
              label="Expires after"
              thumbLabels={["Expires after"]}
              min={1}
              max={90}
              tip={(days) => `${days} ${days === 1 ? "day" : "days"}`}
            />
          )}
        </form.AppField>
        <form.AppField name="requirePasskey">
          {(field) => (
            <field.SwitchField label="Require a passkey" description="Ask for Face ID or a security key to sign." />
          )}
        </form.AppField>
        <div className="flex justify-end">
          <form.SubmitButton>Create session</form.SubmitButton>
        </div>
      </form.Form>
    </form.AppForm>
  )
}
