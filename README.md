# Handoff Lens

Handoff Lens is a Forge app for Jira that finds work most likely to fall through the cracks during a team handoff: unassigned issues, stale updates, blockers, overdue or soon-due work, high-priority items, and missing context. It scores each open issue, explains why it is risky, and ranks what needs attention first.

Devpost username: **cainken99**

## Why it matters

Handoffs fail quietly. A ticket has no owner, nobody has updated it for a week, it is blocked by another issue, and it is due tomorrow — but that risk is scattered across fields nobody reviews together. Handoff Lens turns those signals into one clear brief a team can act on before leave, rotation, or escalation.

## How it works

- Jira global page (`jira:globalPage`, UI Kit) — appears under **Apps → Handoff Lens** in Jira, so judges and users can find it without a special URL.
- Reads open Jira issues with the enhanced JQL search endpoint (`POST /rest/api/3/search/jql`), following `nextPageToken` pagination up to 200 issues.
- Least privilege: the only scope is read-only `read:jira-work`. No write/admin scopes, no external egress, no storage, no backend resolver.
- Maps assignee, status/category, update time, due date, priority, description (Atlassian Document Format), and blocking links into a transparent risk model. Completed issues and completed blockers add no risk; date-only due dates are treated as end-of-day.
- Scores handoff risk from 0–100 with a human-readable reason and point value for every signal.
- Shows critical/high/medium/low counts, the highest-risk issues first, and a full ranked list.
- Falls back to labelled demo data when a site has no open issues or the API cannot be reached, and offers a **Show demo data** button so judges can always see every risk level.

## Run the core tests

```bash
npm install
npm test        # 10 automated tests
npm run demo    # prints the demo handoff brief as JSON
```

## Deploy with Forge

Deployment requires an Atlassian developer account/site and explicit approval
from the account holder. Never share passwords or API tokens in chat.

1. Create an Atlassian developer account and development site.
2. Install the Forge CLI: `npm install -g @forge/cli@latest`, then run `forge login` interactively.
3. Register the app with `forge create` (select Jira → UI Kit → jira-global-page) in a Developer Space. This issues the real `app.id` — never hand-build or invent an app ID.
4. Copy this project's `manifest.yml` module/scope settings and `src/` files into the registered app, keeping the issued `app.id`.
5. Install dependencies: `npm install`
6. Validate: `forge lint`
7. Deploy: `forge deploy`
8. Install on a development/demo site: `forge install --demo-site` (or `forge install` and choose the site).
9. Open **Apps → Handoff Lens** in Jira and confirm live issues load.
10. Generate the judge installation link for the Devpost submission.

## Codegeist submission notes

- Category draft: Software teams (confirm against official rules before submitting).
- Demo: see [DEMO-SCRIPT.md](DEMO-SCRIPT.md) — 3:30 script, judge installation/testing instructions, and scoring table.
- Submission text draft: [SUBMISSION-DRAFT.md](SUBMISSION-DRAFT.md).
- Internal target: submit by 2026-12-20, ahead of the official deadline.
