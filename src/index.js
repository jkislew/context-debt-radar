import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import { analyzeIssue, rankIssues, summarizeRadar } from './lib/scoring.js';

const FIELDS = [
  'summary', 'description', 'status', 'assignee', 'reporter', 'priority',
  'duedate', 'created', 'updated', 'labels', 'issuelinks', 'subtasks',
  'comment', 'issuetype', 'project',
].join(',');

async function fetchIssue(key) {
  const res = await api.asUser().requestJira(
    route`/rest/api/3/issue/${key}?fields=${FIELDS}`
  );
  if (!res.ok) throw new Error(`Jira returned ${res.status} for ${key}`);
  return res.json();
}

// Seeded fallback so a judge demo never shows an empty panel.
// Always labelled as demo data in the UI — never passed off as live.
const DEMO_ISSUE = {
  key: 'DEMO-42',
  fields: {
    summary: 'Checkout payment retry silently drops orders',
    description: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Fix retry.' }] }] },
    status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
    assignee: null, priority: { name: 'Highest' },
    duedate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    created: new Date(Date.now() - 21 * 86400000).toISOString(),
    updated: new Date(Date.now() - 16 * 86400000).toISOString(),
    labels: [],
    issuelinks: [{ type: { inward: 'is blocked by' },
      inwardIssue: { key: 'DEMO-17', fields: { status: { statusCategory: { key: 'indeterminate' } } } } }],
    subtasks: [],
    comment: { comments: [{ created: new Date(Date.now() - 9 * 86400000).toISOString(),
      body: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Which gateway timeout value did we agree on? And who owns the refund path?' }] }] } }] },
  },
};

const resolver = new Resolver();

resolver.define('getContextDebt', async ({ context }) => {
  const key = context?.extension?.issue?.key;
  if (!key) return { demo: true, ...analyzeIssue(DEMO_ISSUE) };
  try {
    return { demo: false, ...analyzeIssue(await fetchIssue(key)) };
  } catch (e) {
    return { demo: true, error: String(e.message || e), ...analyzeIssue(DEMO_ISSUE) };
  }
});

resolver.define('getProjectRadar', async () => {
  // Bounded JQL (enhanced search endpoint; legacy /search was removed).
  const res = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      jql: 'updated >= -60d AND statusCategory != Done ORDER BY updated DESC',
      fields: FIELDS.split(',').filter((x) => x !== 'comment'),
      maxResults: 50,
    }),
  });
  if (!res.ok) { const rows = rankIssues([DEMO_ISSUE]); return { demo: true, rows, summary: summarizeRadar(rows) }; }
  const data = await res.json();
  const rows = rankIssues(data.issues || []).slice(0, 20);
  return { demo: false, rows, summary: summarizeRadar(rows) };
});

export const handler = resolver.getDefinitions();

// Optional Rovo bonus action (see manifest.rovo.yml). Same engine, so the
// agent's answer and the panel score can never disagree.
export async function contextDebtAction(payload) {
  const key = String(payload?.issueKey || '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9]+-\d+$/.test(key)) {
    return 'Give me an issue key like ABC-123 and I will score its context debt.';
  }
  try {
    const r = analyzeIssue(await fetchIssue(key));
    return `${r.brief}\n\nWhy: ${r.risks.map((x) => `${x.title} (+${x.points}): ${x.evidence}`).join('\n') || 'No risks found.'}`;
  } catch (e) {
    return `Could not read ${key}: ${e.message || e}`;
  }
}
