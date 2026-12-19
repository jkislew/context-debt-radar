// Zero-account proof of the engine: `npm run demo`
// Same code the Forge panel runs — no Atlassian site, no LLM, no network.
import { analyzeIssue, rankIssues, summarizeRadar } from '../src/lib/scoring.js';
const adf = (t) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: t }] }] });
const now = Date.now(), d = (n) => new Date(now + n * 86400000).toISOString();
const rotten = { key: 'DEMO-42', fields: { summary: 'Checkout payment retry silently drops orders',
  description: adf('Fix retry. TBD'), status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
  assignee: null, priority: { name: 'Highest' }, duedate: d(2).slice(0, 10), labels: [],
  created: d(-21), updated: d(-16),
  issuelinks: [{ type: { inward: 'is blocked by' }, inwardIssue: { key: 'DEMO-17', fields: { status: { statusCategory: { key: 'indeterminate' } } } } }],
  subtasks: [], comment: { comments: [{ created: d(-9), author: { displayName: 'Ben' },
    body: adf('Which gateway timeout did we agree on? Who owns refunds?') }] } } };
const healthy = { key: 'DEMO-7', fields: { summary: 'Add CSV export to reports',
  description: adf('Users need CSV export. Acceptance criteria: Given a report, when Export is clicked, then a CSV downloads. Decision: https://acme.atlassian.net/wiki/spaces/ENG/pages/1'),
  status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
  assignee: { displayName: 'Ana' }, priority: { name: 'Medium' }, labels: ['export'],
  created: d(-4), updated: d(-1),
  issuelinks: [{ type: { outward: 'relates to' }, outwardIssue: { key: 'DEMO-42' } }], subtasks: [],
  comment: { comments: [{ created: d(-1), author: { displayName: 'Ana' }, body: adf('Started, endpoint done.') }] } } };
for (const issue of [rotten, healthy]) {
  const r = analyzeIssue(issue, now);
  console.log(`\n${r.brief}\nWhy:`);
  for (const x of r.risks) console.log(`  +${x.points} ${x.title} (~${x.fixMinutes} min fix): ${x.evidence}`);
  if (!r.risks.length) console.log('  no risks — context complete');
}
console.log('\nRadar summary:', JSON.stringify(summarizeRadar(rankIssues([healthy, rotten], now)), null, 2));
