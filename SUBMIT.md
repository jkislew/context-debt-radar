# Devpost submission — copy-paste pack (Codegeist 2026)

Deadline: Tue 22 Dec 2026 12:00 PT = Wed 23 Dec 2026 03:00 WIB.
Target submit: 21 Dec WIB at the latest (portal + upload buffer).

## Project name
Context Debt Radar

## Tagline
Every Jira issue gets a context-debt score — with the evidence for every point.

## Category
Apps for Software Teams
Bonus: Best Agents (Rovo) ONLY if the Rovo variant was deployed and seen
working; otherwise leave all bonus boxes unticked.

## About the project (paste)
### Inspiration
AI can think, but knowing what to do takes context. In real Jira projects
the context is what's missing: an issue with no owner, blocked by a ticket
nobody is watching, described in three words, its "why" living in a chat
thread. Teams don't slip because work is hard; they slip because nobody
can pick the work up. We wanted that invisible risk to have a number —
and, unlike an AI summary, a number you can audit.

### What it does
Context Debt Radar is a Forge app for Jira. Open any issue and the panel
shows a Context Debt score (0–100) and ship confidence, then lists every
risk with the evidence behind it and a concrete fix: no owner, open
blockers, staleness, thin description, missing acceptance criteria,
isolated issue, no decision trail (Confluence/docs link), unanswered
questions in comments, deadline pressure, overdue, drifting subtasks,
silent thread, unlabelled, TBD/TODO placeholders, high priority with no
date, owner silent in thread. Every risk carries an estimated fix time,
and the panel ends in a pickup verdict — Ready, pick up only with
answers, or Do not pick up yet. It also generates a copy-ready handover brief
for standup or Slack. A global page ranks recently-updated open issues by
debt, so a lead sees at a glance which work nobody could pick up tomorrow.

### How we built it
Forge UI Kit (`jira:issuePanel` + `jira:globalPage`), a resolver calling
the Jira REST API as the viewing user (single read-only scope:
`read:jira-work`), enhanced JQL search (`/rest/api/3/search/jql`, bounded
query) for the radar, and a pure deterministic scoring engine with unit
tests. Deliberately zero LLM calls: the same issue always gets the same
score, every point is traceable to evidence on the issue, and it costs
nothing to run on any Jira Cloud site.

### Challenges we ran into
Making the score trustworthy: a black-box number would be ignored, so
every signal had to carry its evidence and a fix, and Done issues had to
score zero. Also the legacy Jira search endpoint is gone — the radar uses
the enhanced `/search/jql` endpoint with a bounded query.

### Accomplishments that we're proud of
A complete, installable product — panel, dashboard, handover brief,
11-test scoring engine (plus `npm run demo`, a zero-account
local proof judges can run without a Jira site) — that answers the Codegeist theme literally:
context in, ship confidence out. It works on a fresh Jira site with no
configuration and no AI credits.

### What we learned
Most "AI triage" value is actually missing-data detection. Deterministic
signals with evidence beat a generated summary when a team lead has to
act on the result in standup.

### What's next
Confluence decision-trail checks, per-project debt trends over time,
automation-rule triggers when debt crosses a threshold, and a Rovo agent
that answers "can a new teammate pick up ABC-123 today?" using the same
engine so the agent and the panel can never disagree.

## Code repository
https://github.com/jkislew/context-debt-radar (public; `npm test` + `npm run demo` need no Atlassian account)

## Built with
Atlassian Forge, UI Kit, Jira REST API, Node.js, JavaScript

## Try it out / installation (paste, fill the link)
Installation link: <PASTE FORGE INSTALLATION LINK>
1. Open the installation link and install on your Jira Cloud site
   (admin permission required; read-only scope `read:jira-work`).
2. Open any issue → "Context Debt Radar" panel in the issue view.
3. For the ranking view: Jira Apps menu → Context Debt Radar.
4. No configuration needed. To see a high score, open an old unassigned
   issue; to see a low score, open a well-described issue with acceptance
   criteria and a Confluence link.
Technology requirement: built entirely on Atlassian Forge (manifest with
jira:issuePanel + jira:globalPage modules, Forge resolver functions, UI
Kit frontend) integrating with Jira via the Jira REST API.

## Video
Public YouTube, under 5 minutes (script in DEMO-SCRIPT.md, target 2:45).
Paste the YouTube link in the video field. Judges may not watch past
3 minutes — the working demo must start before 0:30.
