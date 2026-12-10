import { assert, describe, it } from "@effect/vitest"

import { assemble, label, layout, ops, push, pushLabel, pushWidth, toHex } from "../../evm/assembler.ts"

describe("assemble", () => {
  it("pushes with the fewest bytes, PUSH0 for zero", () => {
    assert.strictEqual(
      toHex(assemble([push(0), push(1), push(0x100), push(1n << 255n)])),
      `5f60016101007f8${"0".repeat(63)}`
    )
  })

  it("pushes a fixed width when asked", () => {
    assert.strictEqual(toHex(assemble([pushWidth(0, 2), pushWidth(0x28, 3)])), "61000062000028")
    assert.throws(() => assemble([pushWidth(0x1234, 1)]))
  })

  it("places labels as JUMPDESTs and resolves references to PUSH2", () => {
    const program = [pushLabel("end"), ops("JUMP"), label("end"), ops("STOP")]
    assert.strictEqual(toHex(assemble(program)), "610004565b00")
    assert.strictEqual(layout(program).get("end"), 4)
  })

  it("flattens nested programs", () => {
    assert.strictEqual(toHex(assemble([[ops("ADD")], [[ops("MUL")]]])), "0102")
  })

  it("refuses unknown and duplicate labels", () => {
    assert.throws(() => assemble([pushLabel("missing")]), /unknown label/)
    assert.throws(() => assemble([label("twice"), label("twice")]), /duplicate label/)
  })

  it("refuses pushes out of range", () => {
    assert.throws(() => assemble([push(-1n)]))
    assert.throws(() => assemble([push(1n << 256n)]))
  })
})
