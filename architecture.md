# Architecture & Design — Proposely

## Product
A client-side, live proposal studio: editable brief and services on the left, polished one-page proposal on the right. No login, persistence, server, or database is required; all input stays in the browser session. Build with semantic HTML, CSS, and native JavaScript modules on Vite. Separate pricing/date/text transformations into a pure module so calculation behavior can be tested with Node's built-in test runner.

## Confirmed visual direction
The user-approved direction is clean and professional. Three internal directions considered: editorial consulting studio (0.06), warm modern business software (0.04), and monochrome stationery (0.03). Chosen: editorial consulting studio, expressed as a practical studio workspace rather than a marketing site.

- **Design movement:** Contemporary editorial / boutique consulting stationery, with restrained SaaS interaction patterns.
- **Core principles:** Readability before decoration; details feel easy to edit; the proposal reads like a finished document; financial information is transparent.
- **Color philosophy:** Warm paper and ink make the proposal inviting and print-friendly; a saturated periwinkle-blue gives controls and active states a confident, unmistakable signal; muted sage marks completion and trust.
- **Layout paradigm:** A full-height, fixed-feeling workbench with a compact scrolling input rail and a generous proposal canvas; on small screens the form stacks above the paper.
- **Signature elements:** Subtle paper grain/grid texture in the workspace; an outlined document glyph as the wordmark mark; a cobalt accent rule and section numbers on the proposal.
- **Interaction philosophy:** Changes appear immediately, without a save state; fields remain native and forgiving; added line items are easy to spot and remove; copy confirms success inline.
- **Animation:** Short opacity/translate transitions for copy status and added/removed rows; no looping motion or movement that distracts from typing.
- **Typography system:** Inter/system sans for controls and utility text; a refined Georgia/serif headline on the paper for an editorial contrast. Strong section hierarchy and tabular numerals for prices.
- **Brand essence:** A small, thoughtful tool for consultants and independent studios to turn a client brief into a clear proposal quickly; precise, calm, capable.
- **Brand voice:** Direct, warm, and specific. Example: “A clearer brief. A better first draft.” “Your proposal is ready to share.”
- **Wordmark & logo:** A compact outlined page with a folded corner paired with the word “Proposely”; rendered as lightweight inline SVG/CSS, not a generic icon font.
- **Signature brand color:** Cobalt/periwinkle blue `#5968D9`.

## Structure
- `index.html`: accessible app shell, page metadata, route manifest served from `public/manus-routes.json`.
- `src/main.js`: initial sample state, DOM bindings, dynamic service rows, live preview rendering and copy action.
- `src/proposal.js`: pure formatting, date range, pricing and plain-text proposal functions.
- `src/styles.css`: responsive split workspace and print-like proposal styling.
- `tests/proposal.test.js`: deterministic tests for price calculations, discount bounds, and text output.

## Runtime
Vite serves the root app on port 3000 and builds to `dist/`. No runtime services or user credentials are needed. `pnpm` is pinned in `package.json`; lifecycle script permissions are declared in `pnpm-workspace.yaml`.
