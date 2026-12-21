# Contributing to Proposely

Thank you for considering a contribution. Proposely is a browser-based English/Arabic proposal generator. Changes should preserve both language workflows and the app's one-page proposal and PDF-export experience.

## Development setup

Requirements: Node.js 22 or newer and pnpm 11.25.0. Activate the pinned pnpm version with Corepack:

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
```

Clone the repository and install its locked dependencies:

```bash
git clone https://github.com/OWNER/REPOSITORY.git
cd REPOSITORY
pnpm install --frozen-lockfile
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Replace `OWNER/REPOSITORY` with the actual GitHub path.

## Before opening a pull request

Run the automated tests and production build:

```bash
pnpm test
pnpm build
```

There is no lint script configured at this time. Do not report a lint check as having passed unless one is added and run.

For user-facing changes, also review the affected flows manually:

- Switch between English and Arabic and verify that entered proposal data is retained.
- Check Arabic right-to-left layout and text direction in the preview and copied text.
- Verify quantities, prices, subtotal, discount, total, dates, timeline, and custom terms.
- Export a PDF in each affected language; check that it is readable, complete, and remains one page.
- Review narrow-screen layout when changing responsive styles.

## Localization and PDF guidance

- Keep interface strings in `src/i18n.js` rather than adding scattered language-specific text.
- Maintain equivalent English and Arabic functionality. Use natural Arabic phrasing and check RTL alignment and punctuation.
- Preserve the Arabic font embedding behavior in `src/pdf.js`. If changing or adding a font, include its license and source information in the repository.
- Avoid changing calculations in only one output path; preview, copy text, and PDF should agree.

## Pull requests

- Create a focused branch for each change and keep the diff limited to its purpose.
- For behavior changes, include or update tests in `tests/`.
- Describe the user problem, the change, and how you tested it. Include screenshots for visual changes when useful, without exposing real client information.
- Do not include secrets, real client proposal data, generated dependency folders, or unrelated build output.
- Discuss substantial product or architecture changes in an issue before implementation.

## Reporting bugs and proposing features

Use the repository's Bug report or Feature request issue forms. Include reproducible steps and relevant browser/OS details. Remove names, contact details, pricing, and other confidential client information from screenshots, logs, and examples.

## License and third-party assets

Proposely has a proprietary end-user license at [`LICENSE`](LICENSE). It permits use of the deployed application as an end user only and does not grant source-code reuse, modification, or distribution rights. The bundled Noto Naskh Arabic font has its own license at `public/fonts/OFL.txt`; that font license does not apply to the application source code.
