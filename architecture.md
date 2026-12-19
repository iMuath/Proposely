# Architecture & Design — Proposely

## Product
A client-side, live proposal studio: editable brief and services on the left, polished one-page proposal on the right. No login, persistence, server, or database is required; all input stays in the browser session. Build with semantic HTML, CSS, and native JavaScript modules on Vite. Pricing/date/text transformations remain in a pure module tested with Node's built-in test runner. Four proposal theme definitions are shared between live-preview styling and the PDF export module so the chosen aesthetic is consistent across outputs.

## Confirmed visual direction
The original approved direction is clean and professional. Proposely uses an editorial consulting-studio workspace by default, with additional contrasting proposal aesthetics for different brands.

- **Design movement:** Contemporary editorial / boutique consulting stationery, with restrained SaaS interaction patterns.
- **Core principles:** Readability before decoration; details feel easy to edit; the proposal reads like a finished document; financial information is transparent.
- **Color philosophy:** Warm paper and ink make the default proposal inviting and print-friendly; alternate themes cover crisp teal, craft-inspired terracotta, and high-contrast dark/lime.
- **Layout paradigm:** Full-height workbench with compact scrolling input rail and generous proposal canvas; form stacks above the document on small screens.
- **Signature elements:** Subtle workspace texture; outlined document wordmark; cobalt section markers in the default Editorial theme; theme color swatches mirror each document's signature accent.
- **Interaction philosophy:** Changes appear immediately; fields remain native and forgiving; service items are easy to add/remove; exports acknowledge completion inline.
- **Animation:** Short opacity/translate transitions for copy/export status and added rows; no looping motion.
- **Typography system:** DM Sans/system sans for controls; a refined serif headline in Editorial and Warm themes; Modern/Bold use a sans display voice; tabular numerals for prices.
- **Brand essence:** A small tool for consultants and independent studios to turn client briefs into clear proposals quickly; precise, calm, capable.
- **Brand voice:** Direct, warm, and specific. Example: “A clearer brief. A better first draft.” “Your proposal is ready to share.”
- **Wordmark & logo:** Compact outlined page with a folded corner paired with “Proposely”; rendered with lightweight inline SVG/CSS.
- **Signature brand color:** Cobalt/periwinkle blue `#5968D9` for the default theme.

## Structure
`index.html` is the app shell and `public/manus-routes.json` is the route manifest. `src/main.js` owns sample state, DOM bindings, dynamic service rows, live preview, and export/copy actions. `src/proposal.js` owns pure pricing, text, and timeline helpers. `src/themes.js` centralizes brand palettes. `src/pdf.js` creates vector PDFs in the browser with jsPDF. `src/styles.css` styles the responsive editor and themed proposal. `tests/proposal.test.js` covers financial rules, dates, text, and PDF output.

## Runtime
Vite serves port 3000 and builds to `dist/`. `pnpm` is pinned. The app requires no runtime services or credentials; jsPDF is bundled for direct PDF downloads.
