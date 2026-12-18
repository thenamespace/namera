import { assert, describe, it } from "@effect/vitest"

import { assemble, layout, toHex } from "../../evm/assembler.ts"
import { program, SIGNATURE_LENGTH } from "../../leanSphincs/program.ts"
import { MAX_RUNTIME_SIZE, renderValidator, runtime } from "../../leanSphincs/render.ts"

const JUMPDEST = 0x5b

describe("LeanSphincsValidator's program", () => {
  const code = assemble(program)
  const labels = layout(program)

  it("fits EIP-170", () => {
    assert.isAtMost(code.length, MAX_RUNTIME_SIZE)
    assert.strictEqual(runtime().length, code.length)
  })

  it("enters each chain's steps at 16 × digit: sixteen JUMPDESTs exactly 16 bytes apart", () => {
    for (let c = 0; c < 36; c++) {
      const base = labels.get(`chain${c}.0`)
      assert.isDefined(base, `chain ${c}`)
      for (let digit = 0; digit <= 15; digit++) {
        assert.strictEqual(labels.get(`chain${c}.${digit}`), base! + 16 * digit, `chain ${c}, digit ${digit}`)
        assert.strictEqual(code[base! + 16 * digit], JUMPDEST, `chain ${c}, digit ${digit}`)
      }
    }
  })

  it("places every label on a JUMPDEST", () => {
    for (const [name, position] of labels) assert.strictEqual(code[position], JUMPDEST, name)
  })
})

describe("renderValidator", () => {
  it("deploys the runtime from the constructor and states its size", () => {
    const code = runtime()
    const source = renderValidator(code)
    const hex = [...source.matchAll(/hex"([0-9a-f]*)"/g)].map((match) => match[1]).join("")
    assert.strictEqual(hex, toHex(code))
    assert.include(source, `${code.length} bytes`)
    assert.include(source, `${SIGNATURE_LENGTH}-byte signatures`)
    assert.include(source, "contract LeanSphincsValidator")
  })
})
