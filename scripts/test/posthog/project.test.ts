import { assert, describe, it } from "@effect/vitest"

import { desiredSettings, matches, settingsPatch, SITE_URL, TEST_ACCOUNT_FILTERS } from "../../posthog/project.ts"

describe("settingsPatch", () => {
  it("turns on what the site needs on a fresh project", () => {
    const patch = settingsPatch({ app_urls: [], recording_domains: null, test_account_filters: [] })

    assert.deepStrictEqual(patch["app_urls"], [SITE_URL])
    assert.deepStrictEqual(patch["test_account_filters"], TEST_ACCOUNT_FILTERS)
    assert.strictEqual(patch["session_recording_opt_in"], true)
    assert.strictEqual(patch["session_recording_minimum_duration_milliseconds"], 2000)
    // No recording domains means replays record everywhere: left alone.
    assert.notProperty(patch, "recording_domains")
  })

  it("is empty once the project matches", () => {
    const current = { ...desiredSettings({}), id: 1, name: "Namera" }
    assert.deepStrictEqual(settingsPatch(current), {})
  })

  it("adds to another app's URLs, recording domains and filters without dropping them", () => {
    const theirs = { key: "$host", type: "event", operator: "is_not", value: ["staging.example.com"] }
    const patch = settingsPatch({
      app_urls: ["https://example.com"],
      recording_domains: ["https://example.com"],
      test_account_filters: [theirs, TEST_ACCOUNT_FILTERS[0]]
    })

    assert.deepStrictEqual(patch["app_urls"], ["https://example.com", SITE_URL])
    assert.deepStrictEqual(patch["recording_domains"], ["https://example.com", SITE_URL])
    assert.deepStrictEqual(patch["test_account_filters"], [theirs, ...TEST_ACCOUNT_FILTERS])
  })
})

describe("matches", () => {
  it("compares only the desired fields, lists of values as sets and null as absent", () => {
    assert.isTrue(matches({ a: 1 }, { a: 1, b: 2 }))
    assert.isTrue(matches(["x", "y"], ["y", "x"]))
    assert.isTrue(matches({ a: null }, {}))
    assert.isFalse(matches({ a: 1 }, { a: 2 }))
    assert.isFalse(matches([{ a: 1 }, { a: 2 }], [{ a: 2 }, { a: 1 }]))
    assert.isFalse(matches(["x"], ["x", "y"]))
  })
})
