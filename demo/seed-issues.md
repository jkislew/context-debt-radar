# Seed issues for the demo (create in your Jira project, ~5 minutes)

1. **Rotten (high debt)** — Summary: "Checkout payment retry silently
   drops orders". Description: "Fix retry." Priority Highest, due date
   +2 days, no assignee, no labels. Comment: "Which gateway timeout
   value did we agree on? And who owns the refund path?" Link: create
   "Payment gateway timeout config" and link rotten issue as
   *is blocked by* it. (Staleness signals need age — an old existing
   issue works even better for the video; the other signals fire on a
   fresh issue too.)
2. **Healthy (low debt)** — Summary: "Add CSV export to reports".
   Assignee: you. Labels: export. Description includes problem,
   "Acceptance criteria: Given a report, when Export is clicked, then a
   CSV downloads", and a Confluence page link. Link it *relates to*
   issue 1. Comment: "Started, export endpoint done."
3. **Mid** — any normal in-progress issue with an owner but no acceptance
   criteria, to populate the radar ranking between the two extremes.

Screenshot list for Devpost gallery: panel on rotten issue, panel on
healthy issue, radar global page, handover brief close-up.
