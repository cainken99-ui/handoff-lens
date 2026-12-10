# Handoff Lens — Codegeist submission draft

Updated 2026-12-10. Devpost username: **cainken99**.
Internal submission target: 2026-12-20.

**Tagline:** Find ownerless, stale, blocked and soon-due Jira work before a handoff drops it.

## Inspiration
Handoffs fail quietly. A ticket has no owner, nobody has updated it for a week,
it is blocked by another issue, and it is due tomorrow — but that risk is
scattered across fields nobody reviews together. When someone goes on leave,
rotates off a team, or escalates an incident, the most dangerous work is the
work nobody can see in one place.

## What it does
Handoff Lens reads open Jira issues, scores handoff risk from 0–100 using
transparent signals — no assignee, stale updates, blockers, overdue or
due-soon dates, high priority, and missing description/context — and explains
every point in plain language. It shows critical/high/medium/low counts, the
issues that need attention first, and a full ranked list a team can act on
before a handoff.

## How we built it
- Atlassian Forge Jira global-page app (UI Kit, under Apps → Handoff Lens)
  with least-privilege read-only `read:jira-work` scope only — no write
  access, no external egress, no storage, no backend resolver.
- Enhanced Jira JQL search (`POST /rest/api/3/search/jql`) with
  `nextPageToken` pagination up to 200 open issues, mapped into a
  transparent risk model. Completed blockers and date-only due dates are
  handled so healthy work is not flagged by mistake.
- Relative-date demo data covering every risk level, so judges see the full
  experience even on an empty development site; live data replaces it when
  open issues exist.
- 10 automated tests for risk scoring, Jira mapping, search pagination,
  ranking and demo coverage.
- Registered, deployed to development and production, installed on a Jira
  Cloud site and verified against live data: 6 open Operations issues ranked
  correctly with the critical issue first.

## Challenges
Turning scattered Jira fields into a score people trust meant every point had
to be explainable, not a black box. Blocked-by links and Atlassian Document
Format descriptions also needed careful mapping so missing context is detected
reliably. A due-date scoring bug — computing end-of-day in UTC instead of the
viewer's local timezone — was caught in live testing, fixed, redeployed and
re-verified.

## What's next
Saved handoff views per team, a copyable handoff brief, and reminders for
issues whose risk rises while their owner is away.

## Demo flow (under 5 minutes)
1. Open Apps → Handoff Lens in Jira — live data loads, counts and the
   critical issue are visible first. Full script: DEMO-SCRIPT.md
   (about 3 minutes, under the 5-minute limit).
2. Read why the top live issue is critical, reason by reason.
3. Show demo data to cover every risk level (OPS-12 at 100/100), then refresh
   back to live Jira issues.
4. Close on the calm low-risk items: the point is a short, trusted action list.

## Judge testing
Use the installation link supplied in the Devpost submission, approve the
single read-only `read:jira-work` scope on a Jira Cloud site you administer,
then open Apps → Handoff Lens. Full instructions: DEMO-SCRIPT.md.

## Still needed before submission
- [x] Atlassian developer site, Forge registration, lint, development +
      production deployment, installation and live-data verification
- [x] Judge installation link generated
- [ ] Public YouTube demo under 5 minutes (script ready in DEMO-SCRIPT.md)
- [ ] Source pushed to the public repository (awaiting repository authorisation)
- [ ] Final category check against official Codegeist rules
- [ ] Account-holder approval before final Devpost submission (target 2026-12-20)
