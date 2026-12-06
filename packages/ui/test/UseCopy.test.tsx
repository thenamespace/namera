import { describe, expect, it } from "@effect/vitest"
import { useCopy } from "@namera-ai/ui/hooks/use-copy"
import { act, renderHook, waitFor } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"

describe("useCopy", () => {
  it("stays uncopied where there is no clipboard", async () => {
    // jsdom has no Clipboard API until user-event attaches one.
    expect(navigator.clipboard).toBeUndefined()
    const { result } = renderHook(() => useCopy(50))
    let ok = true
    await act(async () => {
      ok = await result.current.copy("npm i @namera-ai/sdk")
    })
    expect(ok).toBe(false)
    expect(result.current.copied).toBe(false)
  })

  it("copies, shows copied, then resets after the delay", async () => {
    userEvent.setup()
    const { result } = renderHook(() => useCopy(50))
    expect(result.current.copied).toBe(false)
    let ok = false
    await act(async () => {
      ok = await result.current.copy("0x7a3f…c91e")
    })
    expect(ok).toBe(true)
    expect(result.current.copied).toBe(true)
    expect(await navigator.clipboard.readText()).toBe("0x7a3f…c91e")
    await waitFor(() => expect(result.current.copied).toBe(false))
  })
})
