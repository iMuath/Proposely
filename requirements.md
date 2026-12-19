# Requirements — Proposely Proposal Studio

## Product goal
Help a consultant or studio draft a clean, client-ready one-page proposal from a brief, scope, and commercial terms. The result updates live and can be copied as plain text for an email or document.

## Inputs
- Client name, company, and pasted notes describing the client's problem.
- A dynamically editable list of service rows, each with name, description, quantity, and unit price; users can add and remove rows.
- Start date, duration in weeks, payment terms, and discount percentage.
- Currency selection to make service prices explicit.

## Live proposal
- One-page proposal with a plain-language problem summary, proposed solution, itemized scope, pricing table, subtotal, discount, total, timeline, payment terms, and a clear next step.
- Any edits to inputs, service rows, quantities, rates, discount, dates, or currency immediately update the proposal.
- Copy as text includes all proposal sections and pricing, in a format suitable for pasting into email or a document. Show a clear copied confirmation.
- Prefill a realistic sample client, brief, scope, dates, terms, and discount so the product is demonstrable on first open.

## Design and boundaries
- Clean, professional, editorial consulting-studio styling, readable on desktop and mobile.
- No sign-in, server, or database required; edits are local to the browser session.
- Pricing arithmetic must not allow negative quantity/rate/discount values; discount must be bounded from 0% to 100%; invalid numbers resolve safely.
