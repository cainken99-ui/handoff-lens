const DAY_MS = 24 * 60 * 60 * 1000;
const DONE_STATUSES = new Set(["done", "closed", "resolved", "complete", "completed"]);

function toTime(value) {
  if (!value) return null;
  const time = value instanceof Date ? value.getTime() : Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

/**
 * Jira due dates are date-only ("2026-12-10"). Treat them as the end of that
 * day so an issue is not flagged overdue on the morning it is due.
 */
function dueTime(value) {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    // No trailing Z: end of the due day in the viewer's local timezone.
    return Date.parse(`${value.trim()}T23:59:59.999`);
  }
  return toTime(value);
}

function levelFor(score) {
  if (score >= 75) return "critical";
  if (score >= 50) return "high";
  if (score >= 25) return "medium";
  return "low";
}

function isDone(issue) {
  const category = String(issue.statusCategory ?? "").trim().toLowerCase();
  if (category === "done") return true;
  const status = String(issue.status ?? "").trim().toLowerCase();
  return DONE_STATUSES.has(status);
}

export function scoreHandoffRisk(issue, now = new Date()) {
  const nowMs = toTime(now) ?? Date.now();
  if (isDone(issue)) {
    return { key: issue.key, score: 0, level: "low", reasons: [] };
  }

  let score = 0;
  const reasons = [];
  const add = (points, code, message) => {
    score += points;
    reasons.push({ points, code, message });
  };

  if (!issue.assignee) add(25, "unassigned", "No assignee owns the next step.");

  const updatedMs = toTime(issue.updatedAt);
  if (updatedMs === null) {
    add(10, "unknown-update", "No reliable last-update time is available.");
  } else {
    const staleDays = Math.floor((nowMs - updatedMs) / DAY_MS);
    if (staleDays >= 7) add(20, "stale-7d", `No update for ${staleDays} days.`);
    else if (staleDays >= 3) add(10, "stale-3d", `No update for ${staleDays} days.`);
  }

  const blockers = Array.isArray(issue.blockedBy) ? issue.blockedBy.filter(Boolean) : [];
  if (blockers.length > 0) {
    add(20, "blocked", `Blocked by ${blockers.join(", ")}.`);
  }

  const dueMs = dueTime(issue.dueAt);
  if (dueMs !== null && Number.isFinite(dueMs)) {
    if (dueMs < nowMs) add(30, "overdue", "The due date has passed.");
    else if (dueMs - nowMs <= 2 * DAY_MS) add(20, "due-soon", "Due within 48 hours.");
  }

  if (["highest", "high", "critical"].includes(String(issue.priority ?? "").trim().toLowerCase())) {
    add(10, "high-priority", "Marked as high priority.");
  }

  const description = String(issue.description ?? "").trim();
  if (!description) {
    add(10, "missing-context", "Missing description or handoff context.");
  } else if (description.length < 20) {
    add(5, "weak-context", "Description is too brief to hand over safely.");
  }

  score = Math.min(100, score);
  return { key: issue.key, score, level: levelFor(score), reasons };
}

export function buildHandoffBrief(issues, now = new Date()) {
  const ranked = issues
    .map((issue) => ({ issue, risk: scoreHandoffRisk(issue, now) }))
    .sort((a, b) => {
      if (b.risk.score !== a.risk.score) return b.risk.score - a.risk.score;
      const aDue = dueTime(a.issue.dueAt) ?? Number.POSITIVE_INFINITY;
      const bDue = dueTime(b.issue.dueAt) ?? Number.POSITIVE_INFINITY;
      if (aDue !== bDue) return aDue - bDue;
      return String(a.issue.key).localeCompare(String(b.issue.key));
    });

  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const { risk } of ranked) counts[risk.level] += 1;

  return {
    generatedAt: new Date(toTime(now) ?? Date.now()).toISOString(),
    counts,
    needsAttention: ranked.filter(({ risk }) => risk.score >= 50),
    ranked,
  };
}
