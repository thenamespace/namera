/**
 * Loads picker options for what the user types: waits for typing to pause, cancels stale requests, keeps the last
 * results while loading. Pass `items`, `status` and `setQuery` (as `onQueryChange`) to a Combobox or Autocomplete
 * with `filter={false}`. ui-sdk's hook, re-exported so apps don't depend on ui-sdk directly.
 */
export { useAsyncOptions } from "@ui-sdk/react/async-options"
export type { AsyncOptionsContext, AsyncOptionsStatus } from "@ui-sdk/react/async-options"
