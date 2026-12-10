// LeanSphincsValidator inside ERC-4337 validation, checked against ERC-7562: a tracer records every opcode and storage
// slot the validator touches while a leanSPHINCS Kernel account validates its owner's operation.
import { assert } from "@effect/vitest"
import { LeanSphincsValidator } from "@namera-ai/contracts"
import { LeanSphincs } from "@namera-ai/sdk"
import { KernelAccount } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { zeroAddress } from "viem"

import { chainOf, fund, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"
import { associated, banned, tracerOf, traceValidation } from "./erc7562.test-utils.ts"

const tracer = tracerOf([LeanSphincsValidator.addressV1.toLowerCase()])

DevnetTest.layer(Namera)("LeanSphincsValidator under ERC-7562", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("validates an owner operation without banned opcodes, reading only the account's key", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const account = yield* KernelAccount.from({
          client,
          owner: LeanSphincs.toOwner(LeanSphincs.randomSecretKey())
        })
        yield* fund(account.address)
        yield* send(account, [{ to: zeroAddress }])

        const trace = yield* traceValidation(account, account.address, [{ to: zeroAddress, value: 1n }], tracer)

        assert.deepStrictEqual(trace.steps.filter(({ op }) => banned.has(op)), [])
        const storage = trace.steps.filter(({ op }) => op === "SLOAD" || op === "SSTORE")
        assert.lengthOf(storage, 2, "two reads: the account's 36-byte key")
        assert.isTrue(
          storage.every(({ slot }) => associated(trace, account.address)(slot!)),
          "the key's slots are the account's"
        )
      }))
  })
})
