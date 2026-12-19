// Context Debt Radar — deterministic, explainable scoring.
// No LLM calls: every point of debt is traceable to evidence on the issue,
// so the score is free to run, reproducible, and auditable by judges.

export function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  let out = '';
  if (node.type === 'text') {
    out += node.text || '';
    // Link marks carry the URL outside the visible text — without this a
    // Confluence link labelled "decision" is invisible to the checks below.
    for (const m of node.marks || []) if (m.type === 'link' && m.attrs?.href) out += ` ${m.attrs.href} `;
  }
  if (node.type === 'mention') out += `@${node.attrs?.text || node.attrs?.id || ''} `;
  if (node.type === 'inlineCard' && node.attrs?.url) out += ` ${node.attrs.url} `;
  if (node.type === 'hardBreak') out += '\n';
  for (const child of node.content || []) out += adfToText(child);
  if (['paragraph', 'heading', 'listItem', 'blockquote'].includes(node.type)) out += '\n';
  return out;
}

const DAY = 86400000;
const daysBetween = (a, b) => Math.floor((b - a) / DAY);

export function analyzeIssue(issue, now = Date.now()) {
  const f = issue.fields || {};
  const risks = [];
  const add = (points, title, evidence, fix, fixMinutes = 10) =>
    risks.push({ points, title, evidence, fix, fixMinutes });

  const status = f.status?.name || 'Unknown';
  const done = (f.status?.statusCategory?.key || '') === 'done';
  const description = adfToText(f.description).trim();
  const comments = f.comment?.comments || [];
  const commentText = comments.map((c) => adfToText(c.body)).join('\n');
  const links = f.issuelinks || [];
  const blockers = links.filter(
    (l) => l.inwardIssue && /block/i.test(l.type?.inward || '') &&
      l.inwardIssue.fields?.status?.statusCategory?.key !== 'done'
  );
  const ts = (v) => { const t = v ? new Date(v).getTime() : NaN; return Number.isFinite(t) ? t : now; };
  const updated = ts(f.updated);
  const created = ts(f.created);
  const staleDays = daysBetween(updated, now);
  const ageDays = daysBetween(created, now);
  const dueRaw = f.duedate ? new Date(f.duedate).getTime() : NaN;
  const due = Number.isFinite(dueRaw) ? dueRaw : null;
  const dueIn = due ? daysBetween(now, due) : null;
  const priority = f.priority?.name || 'None';
  const highPriority = /highest|high|critical|blocker/i.test(priority);
  const subtasks = f.subtasks || [];
  const openSubtasks = subtasks.filter(
    (s) => s.fields?.status?.statusCategory?.key !== 'done'
  );
  const allText = `${description}\n${commentText}`;
  const hasDecisionLink = /atlassian\.net\/wiki|confluence|docs\.google|notion\.so|architecture decision|\bADR[-\s]?\d/i.test(allText);
  const hasAcceptance = /acceptance criteria|definition of done|given .+ when .+ then|^\s*ac\s*:/im.test(description);
  // A question is open only if no *later* comment from someone else follows
  // it — counting every '?' ever asked punishes issues that were answered.
  const sorted = [...comments].sort((a, b) => ts(a.created) - ts(b.created));
  const author = (c) => c.author?.accountId || c.author?.displayName || null;
  let questions = 0; let lastQuestionAt = null;
  sorted.forEach((c, i) => {
    const q = (adfToText(c.body).match(/\?/g) || []).length;
    if (!q) return;
    const answered = sorted.slice(i + 1).some((d) => !author(c) || author(d) !== author(c));
    if (!answered) { questions += q; lastQuestionAt = ts(c.created); }
  });
  const lastComment = lastQuestionAt;

  if (!done) {
    if (!f.assignee) add(15, 'No owner', 'Assignee is empty — nobody can answer "what is next?"', 'Assign an owner before the next standup.', 2);
    if (blockers.length) add(Math.min(30, blockers.length * 15), 'Open blockers',
      `Blocked by ${blockers.map((b) => b.inwardIssue.key).join(', ')} (not Done).`,
      'Escalate or re-sequence; a blocked issue with no date is a silent slip.');
    if (staleDays >= 14) add(18, 'Stale context', `No update for ${staleDays} days while status is "${status}".`, 'Post a status comment or close/re-scope the issue.');
    else if (staleDays >= 7) add(10, 'Going stale', `No update for ${staleDays} days.`, 'Add a one-line progress note.', 3);
    if (description.length < 80) add(14, 'Thin description',
      description ? `Description is only ${description.length} characters.` : 'Description is empty.',
      'Add problem, scope, and out-of-scope in three lines.');
    if (!hasAcceptance) add(10, 'No acceptance criteria', 'No acceptance criteria / definition of done found in the description.', 'Add Given/When/Then or a checklist a reviewer can verify.');
    if (!links.length && !subtasks.length) add(8, 'Isolated issue', 'No linked issues and no subtasks — its place in the plan is invisible.', 'Link the epic, dependency, or duplicate it belongs to.', 3);
    if (!hasDecisionLink) add(8, 'No decision trail', 'No Confluence/docs link in description or comments — the "why" lives in someone\'s head.', 'Link the decision page or write the decision in a comment.');
    if (questions >= 2 && (!lastComment || daysBetween(lastComment, now) >= 3))
      add(9, 'Unanswered questions', `${questions} question marks in comments, last comment ${lastComment ? daysBetween(lastComment, now) + 'd ago' : 'never'}.`, 'Answer or explicitly park each open question.');
    if (highPriority && dueIn !== null && dueIn <= 3 && dueIn >= 0)
      add(12, 'Deadline pressure', `${priority} priority, due in ${dueIn} day(s), status "${status}".`, 'Confirm scope fits the date or move the date now, not on the day.');
    if (dueIn !== null && dueIn < 0) add(15, 'Overdue', `Due date passed ${-dueIn} day(s) ago, still "${status}".`, 'Re-date with a reason or de-scope today.');
    if (openSubtasks.length && staleDays >= 7)
      add(7, 'Subtasks drifting', `${openSubtasks.length}/${subtasks.length} subtasks open with no update for ${staleDays} days.`, 'Check each subtask owner; close finished work.');
    if (!comments.length && ageDays >= 5)
      add(8, 'Silent thread', `Created ${ageDays} days ago with zero comments.`, 'The first comment should state the plan or the blocker.', 3);
    if (!(f.labels || []).length) add(4, 'Unlabelled', 'No labels — invisible to saved filters and release notes.', 'Add at least one label (area or release).', 1);
    if (/\b(TBD|TODO|FIXME|XXX)\b|\?\?\?/.test(description))
      add(8, 'Placeholder context', 'Description still contains TBD/TODO/FIXME or ??? placeholders.', 'Replace placeholders with the decision, or state who decides and by when.', 5);
    if (highPriority && dueIn === null)
      add(7, 'High priority, no date', `${priority} priority with no due date — urgency without a deadline is invisible to planning.`, 'Set a due date or lower the priority.', 2);
    if (f.assignee && comments.length && ageDays >= 5 &&
        !comments.some((c) => author(c) && ((c.author?.accountId && c.author.accountId === f.assignee.accountId) || (c.author?.displayName && c.author.displayName === f.assignee.displayName))))
      add(7, 'Owner silent in thread', `${comments.length} comment(s), none from owner ${f.assignee.displayName}.`, 'Owner posts the plan, progress, or blocker in the thread.', 3);
  }

  risks.sort((a, b) => b.points - a.points);
  const debt = Math.min(100, risks.reduce((s, r) => s + r.points, 0));
  const confidence = 100 - debt;
  const grade = done ? 'Done' : debt >= 60 ? 'Critical' : debt >= 40 ? 'High' : debt >= 20 ? 'Medium' : 'Low';

  const fixMinutes = risks.reduce((sum, r) => sum + r.fixMinutes, 0);
  const verdict = done ? 'Done — no pickup needed'
    : debt >= 40 || blockers.length || !f.assignee ? 'Do not pick up yet'
    : debt >= 20 ? 'Pick up only with answers to the fixes below'
    : 'Ready for a new teammate to pick up today';
  const brief = [
    `HANDOVER BRIEF — ${issue.key}: ${f.summary || ''}`,
    `Status: ${status} | Owner: ${f.assignee?.displayName || 'UNASSIGNED'} | Priority: ${priority}${f.duedate ? ` | Due: ${f.duedate}` : ''}`,
    `Context debt: ${debt}/100 (${grade}) — ship confidence ${confidence}/100`,
    `Pickup verdict: ${verdict} | Estimated context cleanup: ~${fixMinutes} min`,
    blockers.length ? `Blocked by: ${blockers.map((b) => b.inwardIssue.key).join(', ')}` : 'Blocked by: nothing recorded',
    `Last update: ${staleDays}d ago | Comments: ${comments.length} | Links: ${links.length} | Subtasks open: ${openSubtasks.length}/${subtasks.length}`,
    risks.length ? `Top fixes: ${risks.slice(0, 3).map((r) => r.title).join('; ')}` : 'Top fixes: none — context is complete.',
  ].join('\n');

  return {
    key: issue.key, summary: f.summary || '', status, done,
    assignee: f.assignee?.displayName || null, priority,
    debt, confidence, grade, verdict, fixMinutes, risks, brief,
    facts: { staleDays, ageDays, comments: comments.length, links: links.length,
      blockers: blockers.map((b) => b.inwardIssue.key),
      openSubtasks: openSubtasks.length, subtasks: subtasks.length,
      hasDecisionLink, hasAcceptance, dueIn, openQuestions: questions },
  };
}

export function rankIssues(issues, now = Date.now()) {
  return issues.map((i) => analyzeIssue(i, now))
    .filter((r) => !r.done)
    .sort((a, b) => b.debt - a.debt
      || b.facts.blockers.length - a.facts.blockers.length
      || (a.facts.dueIn ?? 999) - (b.facts.dueIn ?? 999));
}

// Team-level view for the radar page: where is context debt concentrated,
// and what is the single most common fix? Deterministic, like the scores.
export function summarizeRadar(rows) {
  const n = rows.length;
  const debts = rows.map((r) => r.debt).sort((a, b) => a - b);
  const fixCounts = new Map();
  for (const r of rows) for (const risk of r.risks)
    fixCounts.set(risk.title, (fixCounts.get(risk.title) || 0) + 1);
  return {
    count: n,
    avgDebt: n ? Math.round(debts.reduce((s, d) => s + d, 0) / n) : 0,
    medianDebt: n ? (n % 2 ? debts[(n - 1) / 2] : Math.round((debts[n/2-1] + debts[n/2]) / 2)) : 0,
    critical: rows.filter((r) => r.debt >= 60).length,
    high: rows.filter((r) => r.debt >= 40).length,
    unassigned: rows.filter((r) => !r.assignee).length,
    blocked: rows.filter((r) => r.facts.blockers.length).length,
    ready: rows.filter((r) => r.debt < 20 && r.assignee && !r.facts.blockers.length).length,
    cleanupMinutes: rows.reduce((s, r) => s + r.fixMinutes, 0),
    topFixes: [...fixCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([title, count]) => ({ title, count })),
  };
}
