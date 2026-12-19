# Context Debt Radar

A Forge app for Jira that scores how much **context is missing** from an
issue — and shows its working for every point.

Open any issue: the panel shows a Context Debt score (0–100), ship
confidence, each risk with the evidence behind it and the fix, and a
copy-ready handover brief. The global page ranks recently-updated open
issues by debt, so a lead sees which work nobody could pick up tomorrow.

Signals (16): no owner, open blockers, staleness, thin description, missing
acceptance criteria, isolated issue (no links/subtasks), no decision
trail (Confluence/docs/ADR link, incl. ADF link marks), *open* questions
(answered ones don't count), deadline pressure, overdue, drifting
subtasks, silent thread, unlabelled, TBD/TODO placeholders, high
priority with no date, owner silent in thread. Each risk carries an
estimated fix time; the panel gives a pickup verdict (Ready / pick up
only with answers / Do not pick up yet) and total cleanup minutes. The
radar adds team aggregates: median debt, critical/unassigned/blocked/
ready counts, and the most common missing context.

**No LLM calls.** The engine (`src/lib/scoring.js`) is deterministic and
explainable: same issue, same score, every point traceable. Free to run,
auditable, and it never hallucinates a reason.

Public repo: https://github.com/jkislew/context-debt-radar

## Run / deploy

Prereqs: Node 22+, free Atlassian Cloud developer site with Jira,
Forge CLI (`npm install -g @forge/cli`).

```bash
forge login
forge create context-debt-radar --template jira-issue-panel-ui-kit
# copy this repo's manifest.yml, package.json, src/, test/ over the
# generated app, keeping the generated app.id in manifest.yml
npm install
npm test            # 11 scoring tests, no Atlassian account needed
npm run demo        # zero-account proof: rotten 100/100 vs healthy 0/100
forge deploy
forge install --site <your-site>.atlassian.net --product jira
forge tunnel        # optional: live-reload while developing
```

Then open any Jira issue → **Context Debt Radar** panel; global page via
the Jira Apps menu. Seed realistic demo issues from `demo/seed-issues.md`.

Sharing for judges: `forge deploy -e production`, then create an
installation link (Developer Console → your app → Distribution) and put
the link + these steps in the Devpost submission.

## Structure

- `manifest.yml` — `jira:issuePanel` + `jira:globalPage`, scope `read:jira-work` only
- `src/lib/scoring.js` — pure scoring engine (unit-tested)
- `src/index.js` — resolver: live issue fetch, bounded JQL radar
  (`/rest/api/3/search/jql`), labelled demo fallback, Rovo action export
- `src/frontend/` — UI Kit panel + dashboard
- `manifest.rovo.yml` — optional Rovo agent bonus variant (test before claiming)

## Privacy

Read-only scope, runs as the viewing user, stores nothing, sends nothing
to third parties.
