import * as AccountError from "../accounts/AccountError.ts"
import * as ChainError from "../ChainError.ts"
import * as GrantError from "../GrantError.ts"
import * as BundlerError from "../infra/BundlerError.ts"
import * as CompatError from "../infra/CompatError.ts"
import * as PaymasterError from "../infra/PaymasterError.ts"
import * as KeystoreError from "../keys/KeystoreError.ts"
import * as SessionKeyError from "../keys/SessionKeyError.ts"
import type { NameraError } from "../NameraError.ts"
import * as PolicyViolationError from "../PolicyViolationError.ts"
import * as SerializationError from "../SerializationError.ts"
import * as SessionError from "../SessionError.ts"

/** @internal */
export type Kind =
  | "string"
  | "number"
  | "bigint"
  | "hex"
  | "json"
  | "strings"
  | "problems"
  | "account"
  | "store"
  | "cause"
  | ReadonlyArray<string>

/** A field's kind; a trailing `?` marks it optional. */
/** @internal */
export type Fields = { readonly [field: string]: Kind | `${Exclude<Kind, ReadonlyArray<string>>}?` }

/** @internal */
export interface Family {
  readonly fields: Fields
  readonly reasons: {
    readonly [tag: string]: { readonly fields: Fields; readonly make: (fields: never) => unknown }
  }
  readonly make: (fields: Record<string, unknown>, reasons: ReadonlyArray<unknown>) => NameraError
}

const detail = { detail: "string?" } as const
const caused = { detail: "string?", cause: "cause?" } as const
const chain = { chain: "string" } as const
const limit = { attempted: "bigint", remaining: "bigint", resetsAt: "number?" } as const
const reason = <A>(make: new(fields: never) => A, fields: Fields = {}) => ({
  fields,
  make: (input: never) => new make(input)
})

/**
 * Each error family's fields and reasons, and how to build them: what `toJson` writes and `fromJson` reads.
 *
 * @internal
 */
export const families: { readonly [tag: string]: Family } = {
  AccountError: {
    fields: { account: "account" },
    reasons: {
      NotSupported: reason(AccountError.NotSupported, { implementation: "hex?", ...caused }),
      SessionsNotInstalled: reason(AccountError.SessionsNotInstalled, caused),
      SigningFailed: reason(AccountError.SigningFailed, caused),
      InvalidOptions: reason(AccountError.InvalidOptions, caused),
      ChainMismatch: reason(AccountError.ChainMismatch, { expected: "number", actual: "number", ...caused }),
      OwnerNotFound: reason(AccountError.OwnerNotFound, { owner: "hex", ...caused }),
      OwnerExists: reason(AccountError.OwnerExists, { owner: "hex", ...caused }),
      ThresholdUnreachable: reason(AccountError.ThresholdUnreachable, {
        threshold: "number",
        owners: "number",
        ...caused
      }),
      OperationNotSupported: reason(AccountError.OperationNotSupported, { operation: "string", ...caused })
    },
    make: (fields, [reason]) => new AccountError.AccountError({ ...fields, reason } as never)
  },
  BundlerError: {
    fields: { vendor: "string?", url: "string?" },
    reasons: {
      Rejected: reason(BundlerError.Rejected, {
        code: "number",
        aa: "string?",
        data: "hex?",
        revert: "string?",
        ...detail
      }),
      Unsupported: reason(BundlerError.Unsupported, { method: "string", ...detail }),
      Dropped: reason(BundlerError.Dropped, { hash: "hex?", ...detail })
    },
    make: (fields, [reason]) => new BundlerError.BundlerError({ ...fields, reason } as never)
  },
  ChainError: {
    fields: { method: "string?", chainId: "number?", url: "string?" },
    reasons: {
      Transport: reason(ChainError.Transport, caused),
      Rpc: reason(ChainError.Rpc, { code: "number", ...caused }),
      Reverted: reason(ChainError.Reverted, { data: "hex?", ...caused }),
      Timeout: reason(ChainError.Timeout, caused)
    },
    make: (fields, [reason]) => new ChainError.ChainError({ ...fields, reason } as never)
  },
  CompatError: {
    fields: {},
    reasons: { Incompatible: reason(CompatError.Incompatible, { problems: "problems" }) },
    make: (_, [reason]) => new CompatError.CompatError({ reason } as never)
  },
  GrantError: {
    fields: {},
    reasons: {
      Malformed: reason(GrantError.Malformed, { detail: "string" }),
      VersionUnsupported: reason(GrantError.VersionUnsupported, { version: "json" }),
      InvalidSignature: reason(GrantError.InvalidSignature, chain),
      ChainNotCovered: reason(GrantError.ChainNotCovered, chain),
      DigestMismatch: reason(GrantError.DigestMismatch, chain),
      SignerMismatch: reason(GrantError.SignerMismatch, { detail: "string" }),
      PolicyNotFound: reason(GrantError.PolicyNotFound, { index: "number" }),
      RemovalWidens: reason(GrantError.RemovalWidens, { index: "number" }),
      EnableTooLarge: reason(GrantError.EnableTooLarge, { size: "number", max: "number" }),
      UsageNotShared: reason(GrantError.UsageNotShared, { index: "number" })
    },
    make: (_, [reason]) => new GrantError.GrantError({ reason } as never)
  },
  KeystoreError: {
    fields: { store: "store?" },
    reasons: {
      NotFound: reason(KeystoreError.NotFound, { id: "string", ...caused }),
      Locked: reason(KeystoreError.Locked, caused),
      CurveUnsupported: reason(KeystoreError.CurveUnsupported, {
        curve: ["secp256k1", "ed25519", "p256", "lean-sphincs"],
        supported: "strings?",
        ...caused
      }),
      NamespaceUnsupported: reason(KeystoreError.NamespaceUnsupported, { namespace: "string", ...caused }),
      Unavailable: reason(KeystoreError.Unavailable, caused),
      InvalidDigest: reason(KeystoreError.InvalidDigest, { digest: "string", ...caused }),
      InvalidKey: reason(KeystoreError.InvalidKey, {
        id: "string",
        curve: ["secp256k1", "ed25519", "p256", "lean-sphincs"],
        ...caused
      }),
      InvalidSignature: reason(KeystoreError.InvalidSignature, { id: "string", ...caused }),
      Unsupported: reason(KeystoreError.Unsupported, {
        operation: ["create", "list", "remove", "toJson"],
        ...caused
      }),
      ApprovalRequired: reason(KeystoreError.ApprovalRequired, { requestId: "string?", ...caused })
    },
    make: (fields, [reason]) => new KeystoreError.KeystoreError({ ...fields, reason } as never)
  },
  PaymasterError: {
    fields: { vendor: "string?", url: "string?" },
    reasons: {
      Rejected: reason(PaymasterError.Rejected, { vendor: "string", message: "string" }),
      PolicyInactive: reason(PaymasterError.PolicyInactive, detail),
      InsufficientBalance: reason(PaymasterError.InsufficientBalance, detail),
      BundlerBound: reason(PaymasterError.BundlerBound, { bundler: "hex?", ...detail })
    },
    make: (fields, [reason]) => new PaymasterError.PaymasterError({ ...fields, reason } as never)
  },
  PolicyViolationError: {
    fields: {},
    reasons: {
      CallNotAllowed: reason(PolicyViolationError.CallNotAllowed, { call: "number", to: "hex", selector: "hex" }),
      ArgumentRejected: reason(PolicyViolationError.ArgumentRejected, {
        call: "number",
        to: "hex",
        selector: "hex",
        policy: ["arguments", "approvals"]
      }),
      SpendLimitExceeded: reason(PolicyViolationError.SpendLimitExceeded, { token: "hex", ...limit }),
      ValueLimitExceeded: reason(PolicyViolationError.ValueLimitExceeded, limit),
      RateLimited: reason(PolicyViolationError.RateLimited, { remaining: "bigint", resetsAt: "number?" }),
      GasLimitExceeded: reason(PolicyViolationError.GasLimitExceeded, limit),
      SignatureNotAllowed: reason(PolicyViolationError.SignatureNotAllowed, { detail: "string" }),
      PaymasterNotAllowed: reason(PolicyViolationError.PaymasterNotAllowed),
      SessionExpired: reason(PolicyViolationError.SessionExpired, { validUntil: "number" }),
      SessionNotYetValid: reason(PolicyViolationError.SessionNotYetValid, { validAfter: "number" }),
      SessionNotEnabled: reason(PolicyViolationError.SessionNotEnabled),
      SessionRevoked: reason(PolicyViolationError.SessionRevoked)
    },
    make: (_, violations) => PolicyViolationError.make(violations as never)
  },
  SerializationError: {
    fields: {},
    reasons: {
      Malformed: reason(SerializationError.Malformed, { detail: "string" }),
      VersionUnsupported: reason(SerializationError.VersionUnsupported, { version: "json" })
    },
    make: (_, [reason]) => SerializationError.make(reason as never)
  },
  SessionError: {
    fields: {},
    reasons: { InvalidSession: reason(SessionError.InvalidSession, { problems: "problems" }) },
    make: (_, [reason]) => new SessionError.SessionError({ reason } as never)
  },
  SessionKeyError: {
    fields: {},
    reasons: {
      InvalidAddress: reason(SessionKeyError.InvalidAddress, { value: "string" }),
      InvalidPublicKey: reason(SessionKeyError.InvalidPublicKey, { value: "string" }),
      NoSigners: reason(SessionKeyError.NoSigners),
      TooManySigners: reason(SessionKeyError.TooManySigners, { signers: "number", max: "number" }),
      DuplicateSigner: reason(SessionKeyError.DuplicateSigner, { signer: "hex" }),
      InvalidThreshold: reason(SessionKeyError.InvalidThreshold, { threshold: "number", signers: "number" })
    },
    make: (_, [reason]) => new SessionKeyError.SessionKeyError({ reason } as never)
  }
}
