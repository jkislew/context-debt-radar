import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button, Heading, Inline, Lozenge, SectionMessage, Spinner, Stack, Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const appearance = (grade) =>
  grade === 'Critical' || grade === 'High' ? 'removed'
  : grade === 'Medium' ? 'inprogress' : 'success';

const App = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const load = () => {
    setData(null); setError(null);
    invoke('getContextDebt').then(setData).catch((e) => setError(String(e)));
  };
  useEffect(load, []);

  if (error) return <SectionMessage appearance="error"><Text>{error}</Text></SectionMessage>;
  if (!data) return <Spinner />;

  return (
    <Stack space="space.200">
      {data.demo && (
        <SectionMessage appearance="warning">
          <Text>Demo data — live issue could not be read{data.error ? ` (${data.error})` : ''}.</Text>
        </SectionMessage>
      )}
      <Inline space="space.150" alignBlock="center">
        <Heading size="xlarge">{data.debt}/100</Heading>
        <Lozenge appearance={appearance(data.grade)}>{data.grade} context debt</Lozenge>
        <Text>Ship confidence {data.confidence}/100</Text>
      </Inline>
      <Inline space="space.150" alignBlock="center">
        <Lozenge appearance={appearance(data.grade)}>{data.verdict}</Lozenge>
        <Text>Estimated context cleanup: ~{data.fixMinutes} min</Text>
      </Inline>
      <Text>
        {data.key} · {data.status} · Owner: {data.assignee || 'UNASSIGNED'} ·
        {' '}Last update {data.facts.staleDays}d ago · {data.facts.comments} comments ·
        {' '}{data.facts.links} links
      </Text>
      {data.risks.length === 0 ? (
        <SectionMessage appearance="success">
          <Text>No context debt found. A new teammate could pick this up today.</Text>
        </SectionMessage>
      ) : (
        <Stack space="space.150">
          <Heading size="medium">Why this score — every point has evidence</Heading>
          {data.risks.map((r) => (
            <Stack key={r.title} space="space.050">
              <Inline space="space.100">
                <Lozenge appearance="removed">+{r.points}</Lozenge>
                <Text><strong>{r.title}</strong></Text>
              </Inline>
              <Text>{r.evidence}</Text>
              <Text>Fix (~{r.fixMinutes} min): {r.fix}</Text>
            </Stack>
          ))}
        </Stack>
      )}
      <Heading size="medium">Handover brief (copy into Slack / standup)</Heading>
      {data.brief.split('\n').map((line, i) => <Text key={i}>{line}</Text>)}
      <Button onClick={load}>Re-score</Button>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode><App /></React.StrictMode>
);
