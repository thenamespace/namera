/**
 * User preferences on `data-*` attributes, saved between visits, so styles follow them without re-rendering:
 * `createPreference({ values, defaultValue, attribute, storage: createLocalStorage(key) })`, then
 * `<Preferences preferences={[pref]}>` around the part of the app it styles (or `global: true` for `<html>`), and
 * `usePreference(pref)` where the value changes what renders.
 */
export { createCookieStorage, createLocalStorage, createPreference, createSessionStorage } from "@ui-sdk/core"
export type { Preference, PreferenceOptions } from "@ui-sdk/core"
export { Preferences, usePreference } from "@ui-sdk/react/preferences"
export type { PreferencesProps } from "@ui-sdk/react/preferences"
