# Codegeist 2026 — verified research (19 Dec 2026)

Source: official page https://codegeist2026.devpost.com (re-fetched 19 Dec 2026 13:41 WIB; event window 2026-10-27 to 2026-12-22T15:00-05:00 confirmed on page),
cross-checked against search summaries for rules/eligibility details the
landing page does not render.

## Facts
- Sponsor Atlassian, administered on Devpost. Theme: "Build with context.
  Ship with confidence."
- Deadline: **Tue 22 Dec 2026, 12:00 PT** = 20:00 UTC = **Wed 23 Dec 2026,
  03:00 WIB** (verified with `date -d`). Submissions opened 27 Oct 2026.
- Prizes $120,000 cash: per category (Software Teams / Business Teams /
  Specialized Industries) 1st $15,000, 2nd $8,000, 3rd $5,000 (9 winners);
  bonus $1,500 × 6 each: Best Agents (Rovo/Assignable), Best app with
  Atlassian MCP, Best Teamwork Graph integration, Best Marketplace
  published app (24 winners); participation swag first 300 eligible.
  One project: max one grand + one bonus prize.
- Build: Forge app integrating ≥1 of Jira, Confluence, Jira Service
  Management, Bitbucket, Teamwork Graph, Rovo.
- Submit: installation link + instructions for judges, public YouTube demo
  <5 min, category + bonus selection, explanation of Forge requirement,
  complete Devpost form before deadline. No public repo required.
- Judging, equal 20% each: Technological Implementation, Design,
  Potential Impact, Innovation/Idea, Presentation.
- Eligibility: age of majority; excluded residents include Brazil, Quebec,
  Russia, Belarus, Crimea, Cuba, Iran, North Korea, Syria, Sudan, Myanmar
  (+ OFAC). **Indonesia is not excluded.** Free to enter; no purchase.
- Forge LLMs optional and NOT credited — calling them costs money. This
  entry makes zero LLM calls (free-only rule intact).
- Existing apps qualify only if rebuilt/updated on Forge after 27 Oct 2026;
  this is a new build, so no issue.

## Field / EV (honest)
~9,000–11,600 registered (sources differ by crawl date). 33 cash places.
This is a long-shot lane: value is a real, installable Forge app + swag
chance for early eligible submission, not expected income. Submit early,
do not sink days.

## Concept choice (rubric-first)
**Context Debt Radar** (Apps for Software Teams): scores how much context
is missing from a Jira issue — owner, blockers, staleness, thin
description, missing acceptance criteria, no decision trail, unanswered
questions, deadline pressure — with evidence and a fix for every point,
plus a copy-ready handover brief and a global-page radar ranking open
issues by debt.

Differentiation vs the expected field of LLM triage/chat wrappers:
deterministic and explainable (every point traceable to issue evidence),
zero LLM cost, works on any Jira Cloud site, answers the theme literally
(context → ship confidence). One-line: "the only entry that can show its
working for every point it awards."

Bonus tracks: Rovo agent variant prepared (`manifest.rovo.yml`) but only
claim if the user's site has Rovo activated and the agent is seen working.
MCP / Teamwork Graph / Marketplace: not claimed — untested claims hurt
credibility more than a bonus slot helps.

## Risks
- Deploy/install link needs the user's Atlassian account + a Jira Cloud
  site (free developer site). Cannot be done from here.
- UI Kit component/API versions pinned to current npm (@forge/react
  12.6.2, @forge/api 8.6.1, @forge/bridge 7.5.1, @forge/resolver 2.0.2,
  @forge/cli 16.2.0 — checked 19 Dec 2026). If `forge create` generates
  different versions, the generated template wins; copy our src/ over it.
- Judges need the installation link to actually install — test in a
  second site / incognito before submitting.
