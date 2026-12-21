import { describe, expect, it } from "@effect/vitest"
import { decodeSubmit, schemaValidator, useAppForm } from "@namera-ai/ui/forms/form"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import * as Schema from "effect/Schema"

const NewSession = Schema.Struct({
  agent: Schema.Trim.check(
    Schema.isPattern(/^0x[0-9a-fA-F]{40}$/, { message: "Enter the agent's 0x address (40 hex characters)" })
  ),
  dailyLimit: Schema.Finite.check(
    Schema.isGreaterThan(0, { message: "Set a limit above 0 USDC" }),
    Schema.isLessThanOrEqualTo(10_000, { message: "A session can spend at most 10,000 USDC a day" })
  ),
  requirePasskey: Schema.Boolean
})

function NewSessionForm({ onSubmit }: { readonly onSubmit: (value: typeof NewSession.Type) => Promise<void> | void }) {
  const form = useAppForm({
    defaultValues: { agent: "", dailyLimit: 0, requirePasskey: true },
    validators: { onChange: schemaValidator(NewSession) },
    onSubmit: decodeSubmit(NewSession, onSubmit)
  })
  return (
    <form.AppForm>
      <form.Form>
        <form.AppField name="agent">{(field) => <field.TextField label="Agent address" />}</form.AppField>
        <form.AppField name="dailyLimit">{(field) => <field.NumberField label="Daily limit" />}</form.AppField>
        <form.AppField name="requirePasskey">
          {(field) => <field.SwitchField label="Require a passkey" />}
        </form.AppField>
        <form.SubmitButton>Create session</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}

// The field's own message: ui-sdk's announcer repeats it in a live region a moment later, which would match too.
const fieldError = { selector: "[data-slot=\"field-error\"]" }

describe("Form", () => {
  it("shows the schema's message once a field is touched", async () => {
    const user = userEvent.setup()
    render(<NewSessionForm onSubmit={() => {}} />)
    const agent = screen.getByRole("textbox", { name: "Agent address" })
    await user.type(agent, "0x7a3f")
    await user.tab()
    expect(await screen.findByText("Enter the agent's 0x address (40 hex characters)", fieldError)).toBeTruthy()
    expect(agent.getAttribute("aria-invalid")).toBe("true")
  })

  it("blocks the submit while invalid and shows every field's error", async () => {
    const user = userEvent.setup()
    const submitted: Array<unknown> = []
    render(<NewSessionForm onSubmit={(value) => void submitted.push(value)} />)
    await user.click(screen.getByRole("button", { name: "Create session" }))
    expect(await screen.findByText("Enter the agent's 0x address (40 hex characters)", fieldError)).toBeTruthy()
    expect(screen.getByText("Set a limit above 0 USDC", fieldError)).toBeTruthy()
    expect(submitted).toEqual([])
  })

  it("rejects a limit over the cap", async () => {
    const user = userEvent.setup()
    render(<NewSessionForm onSubmit={() => {}} />)
    const limit = screen.getByRole("textbox", { name: "Daily limit" })
    await user.clear(limit)
    await user.type(limit, "25000")
    await user.tab()
    expect(await screen.findByText("A session can spend at most 10,000 USDC a day", fieldError)).toBeTruthy()
  })

  it("submits the decoded values", async () => {
    const user = userEvent.setup()
    const submitted: Array<unknown> = []
    render(<NewSessionForm onSubmit={(value) => void submitted.push(value)} />)
    await user.type(
      screen.getByRole("textbox", { name: "Agent address" }),
      "  0x7a3f00000000000000000000000000000000c91e  "
    )
    const limit = screen.getByRole("textbox", { name: "Daily limit" })
    await user.clear(limit)
    await user.type(limit, "250")
    await user.click(screen.getByRole("switch", { name: "Require a passkey" }))
    await user.click(screen.getByRole("button", { name: "Create session" }))
    await screen.findByRole("button", { name: "Create session" })
    expect(submitted).toEqual([
      { agent: "0x7a3f00000000000000000000000000000000c91e", dailyLimit: 250, requirePasskey: false }
    ])
  })

  it("keeps the submit button pending while the submit runs", async () => {
    const user = userEvent.setup()
    let settle = () => {}
    render(
      <NewSessionForm
        onSubmit={() =>
          new Promise<void>((resolve) => {
            settle = resolve
          })}
      />
    )
    await user.type(
      screen.getByRole("textbox", { name: "Agent address" }),
      "0x7a3f00000000000000000000000000000000c91e"
    )
    const limit = screen.getByRole("textbox", { name: "Daily limit" })
    await user.clear(limit)
    await user.type(limit, "100")
    const submit = screen.getByRole("button", { name: /Create session/ })
    await user.click(submit)
    expect(submit.hasAttribute("data-pending")).toBe(true)
    settle()
    await screen.findByRole("button", { name: "Create session" })
    expect(submit.hasAttribute("data-pending")).toBe(false)
  })
})
