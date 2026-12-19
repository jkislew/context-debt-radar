import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button, Heading, Inline, Lozenge, SectionMessage, Spinner, Stack, Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [data, setData] = useState(null);
  const load = () => { setData(null); invoke('getProjectRadar').then(setData).catch(() => setData({ rows: [] })); };
  useEffect(load, []);
  if (!data) return <Spinner />;
  const rows = data.rows || [];
  const sum = data.summary || {};
  const avg = sum.avgDebt ?? 0;

  return (
    <Stack space="space.200">
      <Heading size="large">Context Debt Radar</Heading>
      <Text>
        Open issues updated in the last 60 days, ranked by how much context is
        missing — not by priority alone. Average debt: {avg}/100 (median {sum.medianDebt ?? 0})
        across {rows.length} issues · {sum.critical ?? 0} critical · {sum.unassigned ?? 0} unassigned ·
        {' '}{sum.blocked ?? 0} blocked · {sum.ready ?? 0} ready to pick up ·
        total cleanup ~{sum.cleanupMinutes ?? 0} min.
      </Text>
      {(sum.topFixes || []).length > 0 && (
        <Text>Most common missing context: {sum.topFixes.map((t) => `${t.title} (${t.count})`).join(' · ')}</Text>
      )}
      {data.demo && <SectionMessage appearance="warning"><Text>Demo data — search returned nothing readable.</Text></SectionMessage>}
      {rows.map((r) => (
        <Inline key={r.key} space="space.150" alignBlock="center">
          <Lozenge appearance={r.debt >= 40 ? 'removed' : r.debt >= 20 ? 'inprogress' : 'success'}>
            {r.debt}/100
          </Lozenge>
          <Text><strong>{r.key}</strong> {r.summary}</Text>
          <Text>{r.status} · {r.assignee || 'UNASSIGNED'} · {r.verdict} · top fix: {r.risks[0]?.title || 'clean'}</Text>
        </Inline>
      ))}
      <Button onClick={load}>Refresh radar</Button>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode><App /></React.StrictMode>
);
