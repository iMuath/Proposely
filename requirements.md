# Requirements — Proposely Proposal Studio

## Product goal
Help consultants and studios draft a clear, client-ready proposal from a brief, scope, and commercial terms. The proposal updates live, can be copied as plain text, printed, and downloaded as a PDF. The original English workflow remains intact, and an Arabic-language interface is available from an in-app language switch.

## Inputs and preferences
Client name, company, and pasted problem notes are editable. Service rows can be added or removed and include name, description, quantity, and unit price. Users set the start date, duration in weeks, payment terms, discount percentage, and currency. A selectable brand aesthetic changes the proposal's visual style. Users can write custom terms and conditions, and can include or omit the proposal's client/provider signature block. Users may upload separate, optional service-provider and client logos; each can be replaced or removed independently.

The English interface uses left-to-right layout; Arabic switches the document language and direction to right-to-left and translates the editor labels, actions, proposal headings, helper text, feedback, theme names, and copy-ready output. Switching language preserves entered values. If the original sample has not been edited, the locale switch selects the corresponding English or Arabic sample; once the user edits the sample, all their content remains unchanged across switches. One example client is provided in each locale so the language workflow can be previewed.

## Live proposal and exports
The live one-page proposal includes a plain-language problem summary, proposed solution, itemized scope, pricing table, subtotal, discount, total, timeline, payment terms, custom terms and conditions, next step, and optional acceptance/signature lines. Optional provider and client logos appear in separate spaces in the proposal preview and PDF without being cropped; logo controls and previews are localized. Every field, locale, and style choice updates the preview immediately. Copy as text includes the current values, terms, selected language, and (when enabled) signature lines, but not image assets. Export to PDF downloads a styled PDF using the selected aesthetic and current proposal values; Arabic exports use an embedded Noto Naskh Arabic font with shaping and RTL text alignment. Print remains available as a separate action.

A realistic sample client, brief, scope, timeline, payment terms, discount, and starting terms are prefilled for demonstration. The starting terms are editable sample language, not legal advice.

## Design and boundaries
The interface is clean, professional, editorial by default, and usable on desktop and mobile. Multiple contrasting proposal aesthetics are available while the app's editing controls remain consistent. RTL mirrors the editor and preview content and the input affordances without changing the underlying proposal data. Logo uploads accept PNG, JPEG, or WebP files up to 5 MB each, are normalized to a maximum 800 × 400 PNG while preserving aspect ratio, and remain only in the browser session. No sign-in, server, or database is required; edits remain in the browser session. Pricing clamps negative quantities/rates and bounds discounts between 0% and 100%; invalid numbers resolve safely.
