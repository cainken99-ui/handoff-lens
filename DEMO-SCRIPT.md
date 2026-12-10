# Handoff Lens — demo script and judge testing guide

Updated 2026-12-10. Project: **Handoff Lens**. Devpost username: **cainken99**.
Target demo length: **about 3 minutes** (hard limit: under 5 minutes).

Status at update: the app is registered, deployed to development and
production, installed on a Jira Cloud site, and verified against live Jira
data (an Operations project with 6 open issues; the top issue ranked first as
critical). A judge installation link has been generated and is supplied in the
Devpost submission. Remaining steps are recording/uploading the public demo
video and final submission approval.

## Before recording

- [ ] Open the installed app once and confirm the source label reads
      **Live Jira data (6 open issues)** — or note the actual count shown.
- [ ] Read the top live issue's actual score and reasons on screen. Scores
      move as due dates pass, so narrate what is visible on the day; do not
      read out a memorised score.
- [ ] Browser zoom set so counts, the source label and the top issue are
      readable at 1080p.
- [ ] No personal names, email addresses, tokens, account menus or unrelated
      tabs on screen. Use a clean browser window/profile.
- [ ] Keep the cursor slow and deliberate; pause one second after each click
      so the source-label change is visible.

## Script (live data first, then demo data)

### 0:00–0:25 — The problem
**On screen:** Jira, then open **Apps → Handoff Lens** and let live data load.
**Say:** "Handoffs fail quietly. A ticket has no owner, nobody has updated it
for days, it is blocked, and it is due soon — but that risk is scattered
across fields nobody reviews together. Handoff Lens puts it in one brief."

### 0:25–1:15 — Live Jira data
**On screen:** The **Live Jira data** source label, the
critical/high/medium/low counts, and the top-ranked live issue with its
reasons. Point to each reason as you name it.
**Say:** "This is live data from this Jira site — open issues scored from 0 to
100 for handoff risk. The top issue is critical, and every point is explained:
who owns it, how stale it is, whether it is blocked, when it is due, its
priority, and whether whoever picks it up has any context. It is not a black
box — a team lead can challenge or fix each reason."

### 1:15–2:05 — Every risk level (demo data)
**On screen:** Click **Show demo data**. Point to the source label change,
then OPS-12 at 100/100, then scroll slowly through high, medium and low.
**Say:** "Judges on an empty site still see the full experience. This curated
set covers every risk level. OPS-12 scores 100: no assignee, no update for
nine days, blocked by another issue, due within 48 hours, high priority, and
no description. Healthy, owned, recently updated work sinks to the bottom, so
the handoff conversation stays focused."

### 2:05–2:45 — Back to live, and how it stays safe
**On screen:** Click **Refresh Jira issues**; show the source label return to
live data and the list re-rank.
**Say:** "One click returns to live issues. Handoff Lens follows the enhanced
JQL search pagination up to 200 open issues so the brief stays fast, and it
asks for only the read-only `read:jira-work` scope — no write access, no
external egress, no storage."

### 2:45–3:05 — Close
**On screen:** The counts and top issue, held still.
**Say:** "Handoff Lens turns scattered Jira fields into a trusted action list:
who owns it, what is blocked, what is stale, and what is due — handled before
a handoff drops anything."
**End card:** Handoff Lens — find ownerless, stale, blocked and soon-due Jira
work before a handoff drops it.

## Judge installation and testing instructions

### Option A — Install link (preferred for judging)
1. Open the judge installation link supplied in the Devpost submission.
2. Choose a Jira Cloud site you administer and approve the single requested
   scope: `read:jira-work` (read-only).
3. In Jira, open **Apps → Handoff Lens**.
4. The brief loads live open issues automatically. If the site has no open
   issues, curated demo data is shown instead and labelled as demo data.
5. Click **Show demo data** any time to see every risk level
   (critical / high / medium / low), and **Refresh Jira issues** to return to
   live data.
6. To verify scoring, create an unassigned, high-priority issue due tomorrow
   with no description, refresh, and watch it rise to the top with reasons.

### Option B — Run from source
```bash
npm install
npm test        # 10 automated tests
npm run demo    # prints the demo handoff brief as JSON
```

## What the scores mean

| Signal | Points |
| --- | --- |
| No assignee | +25 |
| No update for 7+ days (3+ days) | +20 (+10) |
| Blocked by an unfinished issue | +20 |
| Overdue (due within 48 hours) | +30 (+20) |
| High / highest priority | +10 |
| Missing description (very brief description) | +10 (+5) |

Scores cap at 100. Critical ≥ 75, high ≥ 50, medium ≥ 25, otherwise low.
Completed issues and completed blockers do not add risk.

## Still to do before submission

- [ ] Record this script against the live installed app and upload the public
      YouTube demo (under 5 minutes).
- [ ] Push this source (including this file) to the public repository once
      repository authorisation is granted.
- [ ] Final Devpost submission after account-holder approval
      (internal target: 2026-12-20).
