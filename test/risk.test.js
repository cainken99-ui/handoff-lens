import assert from "node:assert/strict";
import test from "node:test";
import { buildHandoffBrief, scoreHandoffRisk } from "../src/risk.js";

const now = new Date("2026-12-09T15:30:00+08:00");

test("flags an unassigned, stale, blocked and urgent issue as critical", () => {
  const risk = scoreHandoffRisk({
    key: "OPS-12",
    status: "In Progress",
    assignee: null,
    updatedAt: "2026-11-30T09:00:00+08:00",
    dueAt: "2026-12-10T17:00:00+08:00",
    blockedBy: ["OPS-9"],
    priority: "High",
    description: "",
  }, now);

  assert.equal(risk.score, 100);
  assert.equal(risk.level, "critical");
  assert.deepEqual(
    risk.reasons.map(({ code }) => code),
    ["unassigned", "stale-7d", "blocked", "due-soon", "high-priority", "missing-context"],
  );
});

test("completed issues carry no handoff risk", () => {
  const risk = scoreHandoffRisk({ key: "OPS-1", status: "Done" }, now);
  assert.equal(risk.score, 0);
  assert.equal(risk.level, "low");
});

test("brief ranks the riskiest issue first", () => {
  const brief = buildHandoffBrief([
    { key: "LOW-1", status: "To Do", assignee: "Mina", updatedAt: now, description: "Ready" },
    { key: "HIGH-1", status: "To Do", assignee: null, updatedAt: "2026-11-01", description: "" },
  ], now);

  assert.equal(brief.ranked[0].issue.key, "HIGH-1");
  assert.equal(brief.needsAttention.length, 1);
});

test("date-only due dates are not overdue on the due day itself", () => {
  const risk = scoreHandoffRisk(
    {
      key: "OPS-50",
      status: "In Progress",
      assignee: "Mina",
      updatedAt: now,
      dueAt: "2026-12-09",
      description: "Detailed handoff notes are included here.",
    },
    now,
  );
  assert.ok(!risk.reasons.some((r) => r.code === "overdue"));
  assert.ok(risk.reasons.some((r) => r.code === "due-soon"));
});

test("done status category and brief descriptions are handled", () => {
  const done = scoreHandoffRisk(
    { key: "OPS-51", status: "Shipped", statusCategory: "done", assignee: null },
    now,
  );
  assert.equal(done.score, 0);

  const weak = scoreHandoffRisk(
    {
      key: "OPS-52",
      status: "To Do",
      assignee: "Mina",
      updatedAt: now,
      description: "Fix it",
    },
    now,
  );
  assert.deepEqual(weak.reasons.map((r) => r.code), ["weak-context"]);
  assert.equal(weak.score, 5);
});
