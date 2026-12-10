const DAY_MS = 24 * 60 * 60 * 1000;

function daysFrom(now, days) {
  return new Date(now.getTime() + days * DAY_MS).toISOString();
}

/**
 * Relative-date demo issues so the judge/demo experience always shows a
 * realistic spread of risk, whenever it is opened. Covers critical, high,
 * medium and low, plus a healthy owned item.
 */
export function demoIssues(now = new Date()) {
  return [
    {
      key: "OPS-12",
      summary: "Prepare storm-season customer notice",
      status: "In Progress",
      assignee: null,
      updatedAt: daysFrom(now, -9),
      dueAt: daysFrom(now, 1),
      blockedBy: ["OPS-9"],
      priority: "High",
      description: "",
    },
    {
      key: "OPS-21",
      summary: "Confirm vendor access for holiday rota",
      status: "In Progress",
      assignee: null,
      updatedAt: daysFrom(now, -4),
      dueAt: daysFrom(now, 1),
      blockedBy: [],
      priority: "Medium",
      description: "",
    },
    {
      key: "OPS-24",
      summary: "Review payment retry alert thresholds",
      status: "To Do",
      assignee: "Ken",
      updatedAt: daysFrom(now, -8),
      dueAt: daysFrom(now, 6),
      blockedBy: ["OPS-20"],
      priority: "Medium",
      description: "Check whether retries are masking a provider outage.",
    },
    {
      key: "OPS-27",
      summary: "Draft release notes for mobile update",
      status: "In Progress",
      assignee: "Mina",
      updatedAt: daysFrom(now, -3),
      dueAt: daysFrom(now, 5),
      blockedBy: [],
      priority: "High",
      description: "",
    },
    {
      key: "OPS-18",
      summary: "Update onboarding checklist",
      status: "To Do",
      assignee: "Mina",
      updatedAt: daysFrom(now, 0),
      dueAt: daysFrom(now, 11),
      blockedBy: [],
      priority: "Medium",
      description: "Add account setup and first-week buddy steps.",
    },
    {
      key: "OPS-30",
      summary: "Archive completed training records",
      status: "To Do",
      assignee: "Ken",
      updatedAt: daysFrom(now, -1),
      dueAt: daysFrom(now, 14),
      blockedBy: [],
      priority: "Low",
      description: "Move signed records to the shared archive folder.",
    },
  ];
}
