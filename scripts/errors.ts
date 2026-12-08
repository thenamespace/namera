import * as Schema from "effect/Schema"

/** A check found problems; each is one line for the report. */
export class CheckFailed extends Schema.TaggedError<
  CheckFailed,
  { readonly brand: unique symbol }
>()("CheckFailed", {
  check: Schema.String,
  problems: Schema.Array(Schema.String)
}) {}

/** A tool the CLI runs (pnpm, tsc, dprint, publint, attw, a bundler, a packed bin) failed or could not start. */
export class ToolFailed extends Schema.TaggedError<ToolFailed, { readonly brand: unique symbol }>()(
  "ToolFailed",
  {
    tool: Schema.String,
    output: Schema.String
  }
) {}

/** The package or repository is not set up as the CLI expects. */
export class SetupError extends Schema.TaggedError<SetupError, { readonly brand: unique symbol }>()(
  "SetupError",
  {
    message: Schema.String
  }
) {}

/** A block explorer's verification API failed or returned an unexpected response. */
export class VerifierFailed extends Schema.TaggedError<VerifierFailed, { readonly brand: unique symbol }>()(
  "VerifierFailed",
  {
    verifier: Schema.String,
    message: Schema.String
  }
) {}

/** A JSON-RPC request to a chain node failed or returned an unexpected result. */
export class RpcFailed extends Schema.TaggedError<RpcFailed, { readonly brand: unique symbol }>()(
  "RpcFailed",
  {
    url: Schema.String,
    method: Schema.String,
    message: Schema.String
  }
) {}

/** A PostHog API request failed (`status` 0 when no response arrived). */
export class PostHogFailed extends Schema.TaggedError<PostHogFailed, { readonly brand: unique symbol }>()(
  "PostHogFailed",
  {
    method: Schema.String,
    path: Schema.String,
    status: Schema.Number,
    message: Schema.String
  }
) {}
