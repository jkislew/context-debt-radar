import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeIssue, rankIssues, adfToText } from '../src/lib/scoring.js';

const NOW = new Date('2026-12-19T00:00:00Z').getTime();
const adf = (t) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: t }] }] });

const healthy = { key: 'ABC-1', fields: {
  summary: 'Add export button', status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
  assignee: { displayName: 'Ana' }, priority: { name: 'Medium' }, labels: ['export'],
  description: adf('Users need CSV export of the report. Acceptance criteria: Given a report, when Export is clicked, then a CSV downloads. Decision: https://acme.atlassian.net/wiki/spaces/ENG/pages/1'),
  created: '2026-12-15T00:00:00Z', updated: '2026-12-18T00:00:00Z',
  issuelinks: [{ type: { outward: 'relates to' }, outwardIssue: { key: 'ABC-2' } }],
  subtasks: [], comment: { comments: [{ created: '2026-12-18T00:00:00Z', body: adf('Started.') }] },
}};

const rotten = { key: 'ABC-9', fields: {
  summary: 'Fix payments', status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
  assignee: null, priority: { name: 'Highest' }, labels: [], duedate: '2026-12-20',
  description: adf('Fix it.'),
  created: '2026-11-20T00:00:00Z', updated: '2026-12-01T00:00:00Z',
  issuelinks: [{ type: { inward: 'is blocked by' }, inwardIssue: { key: 'ABC-3', fields: { status: { statusCategory: { key: 'indeterminate' } } } } }],
  subtasks: [], comment: { comments: [{ created: '2026-12-05T00:00:00Z', body: adf('Which timeout? Who owns refunds?') }] },
}};

test('healthy issue scores low debt', () => {
  const r = analyzeIssue(healthy, NOW);
  assert.ok(r.debt <= 10, `debt=${r.debt}`);
  assert.equal(r.grade, 'Low');
});

test('rotten issue scores critical with evidence for every point', () => {
  const r = analyzeIssue(rotten, NOW);
  assert.ok(r.debt >= 60, `debt=${r.debt}`);
  assert.ok(r.risks.every((x) => x.evidence && x.fix && x.points > 0));
  assert.match(r.brief, /UNASSIGNED/);
  assert.match(r.brief, /ABC-3/);
});

test('done issues carry no debt', () => {
  const done = structuredClone(rotten);
  done.fields.status = { name: 'Done', statusCategory: { key: 'done' } };
  assert.equal(analyzeIssue(done, NOW).debt, 0);
});

test('radar ranks worst first and drops done', () => {
  const rows = rankIssues([healthy, rotten], NOW);
  assert.equal(rows[0].key, 'ABC-9');
});

test('adfToText flattens nested ADF', () => {
  assert.match(adfToText(adf('hello world')), /hello world/);
});

import { summarizeRadar } from '../src/lib/scoring.js';
const clone = (o) => structuredClone(o);

test('answered questions do not count as open', () => {
  const i = clone(rotten);
  i.fields.comment.comments.push({ created: '2026-12-06T00:00:00Z', author: { displayName: 'Ana' }, body: adf('Timeout is 30s, refunds owned by Ana.') });
  i.fields.comment.comments[0].author = { displayName: 'Ben' };
  const r = analyzeIssue(i, NOW);
  assert.equal(r.facts.openQuestions, 0);
  assert.ok(!r.risks.some((x) => x.title === 'Unanswered questions'));
});

test('link-mark href counts as decision trail even if label hides URL', () => {
  const i = clone(healthy);
  i.fields.description = { type: 'doc', content: [{ type: 'paragraph', content: [
    { type: 'text', text: 'Acceptance criteria: Given a report, when Export is clicked, then a CSV downloads. See ' },
    { type: 'text', text: 'the decision', marks: [{ type: 'link', attrs: { href: 'https://acme.atlassian.net/wiki/spaces/ENG/pages/9' } }] },
  ] }] };
  assert.equal(analyzeIssue(i, NOW).facts.hasDecisionLink, true);
});

test('placeholder, dateless-high-priority and silent-owner signals fire', () => {
  const i = clone(healthy);
  i.fields.priority = { name: 'Highest' }; delete i.fields.duedate;
  i.fields.description = adf('Acceptance criteria: Given x, when y, then z. Rollout date TBD. https://acme.atlassian.net/wiki/x plus enough extra context text here.');
  i.fields.created = '2026-12-01T00:00:00Z';
  i.fields.comment.comments = [{ created: '2026-12-18T00:00:00Z', author: { displayName: 'Ben' }, body: adf('Any update?') }];
  const titles = analyzeIssue(i, NOW).risks.map((r) => r.title);
  assert.ok(titles.includes('Placeholder context'), titles.join());
  assert.ok(titles.includes('High priority, no date'), titles.join());
  assert.ok(titles.includes('Owner silent in thread'), titles.join());
});

test('verdict and cleanup estimate are actionable', () => {
  const bad = analyzeIssue(rotten, NOW);
  assert.equal(bad.verdict, 'Do not pick up yet');
  assert.ok(bad.fixMinutes > 0 && bad.risks.every((r) => r.fixMinutes > 0));
  assert.match(bad.brief, /Pickup verdict: Do not pick up yet/);
  assert.match(analyzeIssue(healthy, NOW).verdict, /Ready/);
});

test('summarizeRadar aggregates team debt', () => {
  const s = summarizeRadar(rankIssues([healthy, rotten], NOW));
  assert.equal(s.count, 2); assert.equal(s.unassigned, 1); assert.equal(s.blocked, 1);
  assert.ok(s.avgDebt > 20 && s.topFixes.length >= 1 && s.cleanupMinutes > 0);
});

test('invalid dates and missing fields never crash or NaN', () => {
  const r = analyzeIssue({ key: 'X-1', fields: { updated: 'not-a-date', duedate: 'junk' } }, NOW);
  assert.ok(Number.isFinite(r.debt) && r.debt >= 0 && r.debt <= 100);
  assert.equal(analyzeIssue({}, NOW).key, undefined);
});
