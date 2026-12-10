import assert from "node:assert/strict";
import test from "node:test";
import { mapJiraSearchResponse } from "../src/jira.js";

test("maps Jira search results into handoff-risk inputs", () => {
  const [issue] = mapJiraSearchResponse({
    issues: [
      {
        key: "OPS-12",
        fields: {
          summary: "Prepare customer notice",
          status: { name: "In Progress" },
          assignee: null,
          updated: "2026-11-30T09:00:00.000+0800",
          duedate: "2026-12-10",
          priority: { name: "High" },
          description: {
            type: "doc",
            content: [
              {
                type: "paragraph",
                content: [{ type: "text", text: "Include shelter locations." }],
              },
            ],
          },
          issuelinks: [
            {
              type: { inward: "is blocked by", outward: "blocks" },
              inwardIssue: { key: "OPS-9" },
            },
          ],
        },
      },
    ],
  });

  assert.equal(issue.key, "OPS-12");
  assert.equal(issue.assignee, null);
  assert.deepEqual(issue.blockedBy, ["OPS-9"]);
  assert.match(issue.description, /shelter locations/);
});

import { searchOpenIssues } from "../src/jira.js";

test("ignores completed blockers and keeps assigned users without a display name", async () => {
  const { mapJiraIssue } = await import("../src/jira.js");
  const issue = mapJiraIssue({
    key: "OPS-40",
    fields: {
      summary: "Ship rota",
      status: { name: "In Progress", statusCategory: { key: "indeterminate" } },
      assignee: { accountId: "abc" },
      issuelinks: [
        {
          type: { inward: "is blocked by" },
          inwardIssue: {
            key: "OPS-39",
            fields: { status: { name: "Done", statusCategory: { key: "done" } } },
          },
        },
        {
          type: { inward: "is blocked by" },
          inwardIssue: {
            key: "OPS-38",
            fields: { status: { name: "In Progress", statusCategory: { key: "indeterminate" } } },
          },
        },
      ],
    },
  });
  assert.equal(issue.assignee, "Assigned user");
  assert.deepEqual(issue.blockedBy, ["OPS-38"]);
});

test("search follows nextPageToken and de-duplicates issues", async () => {
  const pages = [
    {
      issues: [{ key: "A-1", fields: { summary: "One" } }],
      nextPageToken: "page-2",
      isLast: false,
    },
    {
      issues: [
        { key: "A-1", fields: { summary: "One again" } },
        { key: "A-2", fields: { summary: "Two" } },
      ],
      isLast: true,
    },
  ];
  const bodies = [];
  const requestFn = async (path, options) => {
    assert.equal(path, "/rest/api/3/search/jql");
    bodies.push(JSON.parse(options.body));
    return { ok: true, status: 200, json: async () => pages[bodies.length - 1] };
  };
  const issues = await searchOpenIssues(requestFn, { pageSize: 1, maxIssues: 10 });
  assert.deepEqual(issues.map((i) => i.key), ["A-1", "A-2"]);
  assert.equal(bodies[0].nextPageToken, undefined);
  assert.equal(bodies[1].nextPageToken, "page-2");
  assert.ok(bodies[0].fields.includes("issuelinks"));
});

test("search surfaces Jira HTTP errors", async () => {
  const requestFn = async () => ({ ok: false, status: 403, json: async () => ({}) });
  await assert.rejects(() => searchOpenIssues(requestFn), /403/);
});
