# leanSPHINCS test vectors

`vectors.json` holds the signatures the leanSPHINCS tests check, for the parameters
`leanSPHINCS:n18:h5.5.18:k16a10w16v36T340`. Messages are 36 bytes and signatures 5,646.

- `accepted` and `rejected`: the specification's vectors, from `ethereum/lean-sphincs`
  (<https://github.com/ethereum/lean-sphincs>, commit `164608fb`, `evm/test/LeanSphincs.t.sol`, MIT OR Apache-2.0).
  `accepted` are four valid signatures from two keys, with each key's 32-byte `seed`; `rejected` are five forgeries:
  digit sums off the target, and three flipped root bits.
- `validator`: signatures for `LeanSphincsValidator`'s tests, made by the SDK's signer (which reproduces `accepted`
  byte for byte). The key's seed is `keccak256("namera.lean-sphincs.fixture-owner")`, and each signature signs
  `hash ‖ 0x00000000`. The tests that compute a hash (the user operation hash, the replay-safe hash, Kernel's
  wrapped hashes) check it against the fixture's, so a change that moves one fails until the fixture is regenerated.
  The SDK's `test/unit/keys/LeanSphincs.signatures.test.ts` checks every signature against the SDK.

To regenerate `validator`, sign each `hash` with `LeanSphincs.sign({ payload: hash, secretKey: seed })` from
`@namera-ai/sdk` and replace its `signature`.
