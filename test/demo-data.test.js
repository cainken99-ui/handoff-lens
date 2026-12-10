import assert from "node:assert/strict";
import test from "node:test";
import { demoIssues } from "../src/demo-data.js";
import { buildHandoffBrief } from "../src/risk.js";

test("demo data shows every risk level for judges", () => {
  const now = new Date("2026-12-09T15:30:00+08:00");
  const brief = buildHandoffBrief(demoIssues(now), now);
  assert.equal(brief.ranked.length, 6);
  assert.ok(brief.counts.critical >= 1);
  assert.ok(brief.counts.high >= 1);
  assert.ok(brief.counts.medium >= 1);
  assert.ok(brief.counts.low >= 1);
  assert.equal(brief.ranked[0].issue.key, "OPS-12");
});
