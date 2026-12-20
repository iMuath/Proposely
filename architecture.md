# Architecture & Design — Proposely

## Product
A client-side, live proposal studio: editable brief and services beside a polished one-page proposal. No login, persistence, server, or database is required; all input stays in the browser session. The interface supports English (LTR) and Arabic (RTL) without changing proposal data on a language switch. The English and Arabic demo samples are swapped only while the initial sample remains untouched; once a user edits it, language changes preserve their data.

Build with semantic HTML, CSS, and native JavaScript modules on Vite. `src/i18n.js` centralizes English and Arabic interface strings. `src/main.js` owns sample state, DOM bindings, dynamic service rows, logo controls, locale/direction changes, live preview, and export/copy actions. `src/logos.js` validates local PNG/JPEG/WebP uploads and normalizes them to bounded PNG data URLs while preserving their aspect ratio. `src/logo-layout.js` clamps independent logo scales and maps logical header positions to language-aware physical slots, shared by preview and PDF. Logos remain in browser-session state; there is no upload service or persistence. `src/proposal.js` owns pure pricing, locale-aware currency/date formatting, summaries, and copy text. `src/themes.js` centralizes four palettes shared between live preview and PDF. `src/pdf.js` generates vector PDFs in the browser with jsPDF and places independently scaled provider/client logos in a theme-independent header band; for Arabic it registers and embeds Noto Naskh Arabic, sets right-to-left handling, and uses jsPDF’s Arabic text-processing hook. The font source and redistribution license are recorded in `assets/fonts/SOURCES.md`, `assets/fonts/OFL.txt`, and `public/fonts/OFL.txt`. `src/styles.css` styles the responsive editor, proposal themes, logos, and RTL overrides. `tests/proposal.test.js` covers financial rules, locale helpers, copy text, logo validation, and PDF output across all proposal themes.

## Confirmed visual direction
The original approved direction is clean and professional. Proposely uses an editorial consulting-studio workspace by default, with additional contrasting proposal aesthetics for different brands.

- **Design movement:** Contemporary editorial / boutique consulting stationery, with restrained SaaS interaction patterns.
- **Core principles:** Readability before decoration; details feel easy to edit; the proposal reads like a finished document; financial information is transparent.
- **Color philosophy:** Warm paper and ink make the default proposal inviting and print-friendly; alternate themes cover crisp teal, craft-inspired terracotta, and high-contrast dark/lime.
- **Layout paradigm:** Full-height workbench with compact scrolling input rail and generous proposal canvas; form stacks above the document on small screens. Arabic mirrors the grid and text flow while keeping the editing workflow familiar.
- **Signature elements:** Subtle workspace texture; outlined document wordmark; cobalt section markers in the default Editorial theme; theme color swatches mirror each document's signature accent.
- **Interaction philosophy:** Changes appear immediately; fields remain native and forgiving; service items are easy to add/remove; exports acknowledge completion inline; locale switching retains edited state.
- **Animation:** Short opacity/translate transitions for copy/export status and added rows; no looping motion.
- **Typography system:** DM Sans/system sans for English controls; a refined serif headline in Editorial and Warm themes; Modern/Bold use a sans display voice; tabular numerals for prices. Arabic UI and PDF use locally bundled Noto Naskh Arabic, distributed with its OFL 1.1 notice and license.
- **Brand essence:** A small tool for consultants and independent studios to turn client briefs into clear proposals quickly; precise, calm, capable.
- **Brand voice:** Direct, warm, and specific. Example: “A clearer brief. A better first draft.” “Your proposal is ready to share.”
- **Wordmark & logo:** Compact outlined page with a folded corner paired with “Proposely”; rendered with lightweight inline SVG/CSS.
- **Signature brand color:** Cobalt/periwinkle blue `#5968D9` for the default theme.

## Structure
`index.html` is the app shell and `public/manus-routes.json` is the route manifest. `src/main.js` owns sample state, event bindings, logo controls, dynamic service rows, locale/direction changes, live preview, and export/copy actions. `src/logos.js` validates and normalizes raster logo files locally. `src/i18n.js` owns the English/Arabic labels and proposal copy. `src/proposal.js` owns pure pricing, locale-aware text, and timeline helpers. `src/themes.js` centralizes brand palettes. `src/pdf.js` creates A4 vector PDFs with jsPDF and places optional provider/client logos in fitted header slots; Arabic output registers the static Regular Noto Naskh Arabic TTF, processes Arabic text, and aligns sections and columns RTL. `public/fonts/NotoNaskhArabic-Regular.ttf` is the browser/PDF font; its accompanying SIL OFL 1.1 license is included. `src/styles.css` styles the responsive editor and themed proposal. `tests/proposal.test.js` covers financial rules, dates, locale text, logo validation, and PDF output.

## Runtime
Vite serves port 3000 and builds to `dist/`. `pnpm` is pinned. The app requires no runtime services or credentials; jsPDF is bundled for direct PDF downloads. The Arabic TTF is fetched locally from the app’s own `/fonts/` path only when Arabic PDF export is requested.
