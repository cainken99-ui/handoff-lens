export const OPEN_ISSUES_JQL = "statusCategory != Done ORDER BY updated ASC";

export const ISSUE_FIELDS = [
  "summary",
  "status",
  "assignee",
  "updated",
  "duedate",
  "priority",
  "description",
  "issuelinks",
];

const DONE_CATEGORIES = new Set(["done"]);
const DONE_STATUS_NAMES = new Set(["done", "closed", "resolved", "complete", "completed"]);

function adfToText(node) {
  if (!node) return "";
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(adfToText).join(" ");
  const ownText = typeof node.text === "string" ? node.text : "";
  const attrsText =
    typeof node.attrs?.text === "string"
      ? node.attrs.text
      : typeof node.attrs?.alt === "string"
        ? node.attrs.alt
        : "";
  const childText = Array.isArray(node.content) ? node.content.map(adfToText).join(" ") : "";
  return `${ownText} ${attrsText} ${childText}`.trim();
}

function isDoneStatus(status) {
  const category = String(status?.statusCategory?.key ?? status?.statusCategory?.name ?? "")
    .trim()
    .toLowerCase();
  if (DONE_CATEGORIES.has(category)) return true;
  return DONE_STATUS_NAMES.has(String(status?.name ?? "").trim().toLowerCase());
}

function blockedByKeys(fields) {
  const links = Array.isArray(fields.issuelinks) ? fields.issuelinks : [];
  const keys = links
    .filter((link) => {
      const inward = String(link?.type?.inward ?? "").toLowerCase();
      if (!inward.includes("blocked") || !link.inwardIssue?.key) return false;
      // A completed blocker no longer blocks the handoff.
      return !isDoneStatus(link.inwardIssue?.fields?.status);
    })
    .map((link) => link.inwardIssue.key);
  return [...new Set(keys)];
}

export function mapJiraIssue(issue) {
  const fields = issue?.fields ?? {};
  const assignee = fields.assignee
    ? (fields.assignee.displayName ?? (fields.assignee.accountId ? "Assigned user" : null))
    : null;
  return {
    key: issue?.key ?? "UNKNOWN",
    summary: fields.summary ?? "(No summary)",
    status: fields.status?.name ?? "",
    statusCategory:
      fields.status?.statusCategory?.key ?? fields.status?.statusCategory?.name ?? "",
    assignee,
    updatedAt: fields.updated ?? null,
    dueAt: fields.duedate ?? null,
    blockedBy: blockedByKeys(fields),
    priority: fields.priority?.name ?? "",
    description: adfToText(fields.description),
  };
}

export function mapJiraSearchResponse(data) {
  const issues = Array.isArray(data?.issues) ? data.issues : [];
  return issues.map(mapJiraIssue);
}

/**
 * Fetch open issues through the enhanced JQL search endpoint, following
 * nextPageToken pagination up to a bounded cap so a large site cannot make
 * the page load forever. `requestFn` is @forge/bridge requestJira in the app
 * and a stub in tests.
 */
export async function searchOpenIssues(requestFn, { pageSize = 50, maxIssues = 200 } = {}) {
  const byKey = new Map();
  let nextPageToken;

  while (byKey.size < maxIssues) {
    const body = {
      jql: OPEN_ISSUES_JQL,
      maxResults: Math.min(pageSize, maxIssues - byKey.size),
      fields: ISSUE_FIELDS,
    };
    if (nextPageToken) body.nextPageToken = nextPageToken;

    const response = await requestFn("/rest/api/3/search/jql", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`Jira API returned ${response.status}`);
    }

    const data = await response.json();
    for (const issue of mapJiraSearchResponse(data)) {
      if (!byKey.has(issue.key)) byKey.set(issue.key, issue);
    }

    nextPageToken = data?.nextPageToken;
    if (!nextPageToken || data?.isLast) break;
  }

  return [...byKey.values()];
}
