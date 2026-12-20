# Proposely

Proposely is a browser-based proposal generator for creating polished, one-page client proposals in English or Arabic. It supports Arabic right-to-left (RTL) layout and Arabic PDF export with a bundled Arabic font.

<!-- Replace OWNER/REPOSITORY in the build badge after connecting this project to GitHub. -->
[![Build](https://github.com/OWNER/REPOSITORY/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/OWNER/REPOSITORY/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-not%20specified-lightgrey)](#license)
[![Version](https://img.shields.io/badge/version-v1.0.0-blue)](./package.json)

## Features

- English and Arabic interface with RTL layout for Arabic.
- Client name, company, and client problem notes.
- Addable service line items with descriptions, quantities, and unit prices.
- Live subtotal, percentage discount, and total calculations.
- Proposal summary, solution, scope, timeline, payment terms, and next step.
- Custom terms, optional signature block, and multiple visual themes.
- Separate optional provider and client logo uploads, each with independent 50–150% size and header start/center/end placement controls. Logos appear in the live preview and PDF. PNG, JPEG, and WebP images up to 5 MB are normalized locally; logos are kept only in the current browser session.
- Copy proposal text and export a one-page PDF.
- Sample client data to explore the proposal workflow.

## Requirements

- Node.js 22 or newer.
- pnpm 11.25.0 (the repository pins this version in `package.json`).

Enable Corepack and activate the pinned pnpm version:

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
```

## Run locally

Clone or download the repository, then run these commands from the project directory:

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Keep the development server running in the terminal while using the app; press `Ctrl+C` to stop it.

## Test and build

Run the automated tests:

```bash
pnpm test
```

Create a production build:

```bash
pnpm build
```

The static production files are generated in `dist/`. The project does not currently require an application server or database. Hosting the build is a separate step; configure your chosen static host to serve the contents of `dist/`.

## Project structure

```text
src/
  main.js       App interface and interactions
  i18n.js       English and Arabic translations
  proposal.js   Proposal data, calculations, and localized formatting
  pdf.js        PDF export and Arabic font handling
  logos.js      Logo file validation and local image normalization
  logo-layout.js Shared logo scaling and direction-aware placement
  styles.css    Responsive styling and RTL layout
public/
  fonts/        Bundled Arabic font and license
tests/
  proposal.test.js
```

## Accuracy and review

Amounts are calculated from the entered quantities and unit prices, with a percentage discount. Check client details, quantities, prices, dates, timeline, payment terms, and custom conditions before sharing a proposal. Invalid numeric input may resolve to zero, so review all number fields. Always inspect the exported PDF before sending it.

## Publishing

A successful local build does not publish the website. In Manus, saving a project checkpoint and publishing it are separate actions; publish the saved version from the project Dashboard. The current project configuration has automatic publishing disabled, so future changes require an explicit publish action. For other static hosts, deploy the generated `dist/` files according to the host's instructions.

## Technology

- Vite
- JavaScript ES modules
- jsPDF
- pnpm

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, testing, localization, and pull request guidance. GitHub issue forms are available for bug reports and feature requests.

## License

No license has been specified for this repository, so the source code is not granted an open-source license. The license badge will remain “not specified” until the repository owner chooses and adds a license. The bundled Noto Naskh Arabic font includes its own license in `public/fonts/OFL.txt`.
