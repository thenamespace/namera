import { Button } from "@namera-ai/ui/components/ui/button"
import { OTPInput, OTPInputGroup, OTPInputSeparator, OTPInputSlot } from "@namera-ai/ui/components/ui/otp-input"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "A one-time code field: one native input under the slots, so paste and autofill work."
}

function Slots({ from, to }: { readonly from: number; readonly to: number }) {
  return (
    <OTPInputGroup>
      {Array.from({ length: to - from }, (_, offset) => <OTPInputSlot key={from + offset} index={from + offset} />)}
    </OTPInputGroup>
  )
}

export default function OtpInputDemo() {
  const [code, setCode] = useState("")
  const [state, setState] = useState<"idle" | "ok" | "bad">("idle")
  return (
    <div className="grid gap-16">
      <Preview className="flex-col items-start">
        <OTPInput
          aria-label="Verification code"
          maxLength={6}
          pattern="digits"
          value={code}
          onValueChange={(next) => {
            setCode(next)
            setState("idle")
          }}
          onValueCommit={(next) => setState(next === "482917" ? "ok" : "bad")}
          {...(state === "ok" ? { "data-verified": "" } : {})}
          {...(state === "bad" ? { "aria-invalid": true } : {})}
        >
          <Slots from={0} to={3} />
          <OTPInputSeparator />
          <Slots from={3} to={6} />
        </OTPInput>
        <p
          className={state === "ok"
            ? "text-[12.5px] text-allow"
            : state === "bad"
            ? "text-[12.5px] text-deny"
            : "text-[12.5px] text-fg-3"}
        >
          {state === "ok"
            ? "Code verified."
            : state === "bad"
            ? "That code didn't match. Try 482917."
            : "Enter the 6-digit code we sent to your phone."}
        </p>
        <Button variant="ghost" size="sm" onClick={() => setCode("")}>Clear</Button>
      </Preview>
      <Preview label="States" className="flex-col items-start">
        <OTPInput aria-label="Filled" maxLength={6} defaultValue="731045">
          <Slots from={0} to={6} />
        </OTPInput>
        <OTPInput aria-label="Disabled" maxLength={6} defaultValue="73" disabled>
          <Slots from={0} to={6} />
        </OTPInput>
      </Preview>
    </div>
  )
}
