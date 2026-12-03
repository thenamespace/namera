---
"@namera-ai/sdk": patch
---

`Keystore.from` is ready for managed signers (AWS or GCP KMS, Turnkey, Privy):

- `create`, `list` and `remove` are optional; without them the store fails those with the new `KeystoreError`
  reason `Unsupported`. Keys a provider manages are used by id through `get`.
- Public keys may be uncompressed, compressed, raw `x ‖ y` or SubjectPublicKeyInfo DER; they are checked to be on the
  curve (`InvalidKey`) and returned uncompressed. Before, a compressed key gave a wrong EVM address.
- Signatures may be DER or 64 or 65 bytes: they are normalized to a low `s` (secp256k1 `v` recovered from the public
  key) and verified against the key (`InvalidSignature`), so KMS signatures work with `ECDSASessionValidator`.
- Every operation receives an `AbortSignal`; `sign` also receives a `SignRequest` saying what the digest is of
  (`digest`, `message`, `typedData`, `transaction`, `authorization`). A provider holding a signature for approval fails
  with `KeystoreError.approvalRequired({ requestId })`.
- `name` names a custom store in errors (`Store: kms (custom)`).
- `Keystore.toJson` on a store other than `encryptedJson` now fails with `Unsupported` instead of `Unavailable`.
