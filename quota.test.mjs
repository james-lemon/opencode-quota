import assert from "node:assert/strict"
import test from "node:test"
import { remainingQuota } from "./quota.mjs"

const window = (windowDurationMins, usedPercent) => ({ windowDurationMins, usedPercent })

test("shows weekly remaining when no 5-hour window is present", () => {
  assert.equal(remainingQuota({ rateLimits: { primary: window(10_080, 15), secondary: null } }), 85)
})

test("shows the tightest of the reported 5-hour and weekly windows", () => {
  assert.equal(remainingQuota({ rateLimits: { primary: window(300, 60), secondary: window(10_080, 15) } }), 40)
  assert.equal(remainingQuota({ rateLimits: { primary: window(300, 15), secondary: window(10_080, 75) } }), 25)
})

test("prefers the named Codex bucket over other buckets", () => {
  assert.equal(remainingQuota({
    rateLimits: { limitId: "other", primary: window(300, 99) },
    rateLimitsByLimitId: { codex: { primary: window(300, 41) } },
  }), 59)
})

test("distinguishes an exhausted quota from unavailable data", () => {
  assert.equal(remainingQuota({ rateLimits: { primary: window(300, 100) } }), 0)
  assert.equal(remainingQuota({ rateLimits: { primary: window(300, null), secondary: window(15, 0) } }), undefined)
  assert.equal(remainingQuota({ rateLimits: { limitId: "other", primary: window(300, 0) } }), undefined)
  assert.equal(remainingQuota({}), undefined)
})
