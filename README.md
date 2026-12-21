# Proposely

[![CI](https://github.com/iMuath/Proposely/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/iMuath/Proposely/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-proprietary-red)](./LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-blue)](./package.json)

**Create polished, one-page client proposals in minutes.** Proposely is a browser-based proposal generator with English and Arabic interfaces, right-to-left (RTL) support, and PDF export.

- **Live app (GitHub Pages):** [imuath.github.io/Proposely](https://imuath.github.io/Proposely/)
- **Manus-hosted version:** [proposely-39xtvngh.manus.space](https://proposely-39xtvngh.manus.space)
- **Install and run locally:** [INSTALL.md](INSTALL.md)
- **Contributing:** [CONTRIBUTING.md](CONTRIBUTING.md)

## Features

- English and Arabic UI, including an RTL layout for Arabic.
- Client name, company, and problem notes, converted into a plain-language proposal summary.
- Editable service rows with descriptions, quantities, and unit prices; live subtotals, discounts, and totals.
- Timeline, payment terms, custom terms and conditions, and an optional signature block.
- Four visual themes: Editorial, Modern, Warm, and Bold.
- Separate provider and client logo uploads. Control each logo independently from 50% to 150% and place it at the start, center, or end of the header. PNG, JPEG, and WebP are supported (up to 5 MB); logos are fitted without cropping and included in the live preview and PDF.
- One-page PDF export, including Arabic text, and a copy-as-text option.
- Sample client data to explore the workflow.

## Quick start

Requirements: **Node.js 22 or newer** and the repository-pinned **pnpm 11.25.0**. From a terminal:

```bash
git clone https://github.com/iMuath/Proposely.git
cd Proposely
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm install --frozen-lockfile
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Keep the development server running while using the app; press `Ctrl+C` to stop it.

For platform-specific notes, troubleshooting, tests, and production builds, see the [installation guide](INSTALL.md).

## Automated checks and deployment

GitHub Actions runs on every branch push, pull request targeting `main`, and manual workflow dispatch. The workflow installs the locked dependencies, runs the test suite, builds the production site, and uploads `dist/` as an artifact. After a successful CI build on a push to `main`, it automatically deploys the site to GitHub Pages. See [`.github/workflows/ci.yml`](.github/workflows/ci.yml) and the [Actions runs](https://github.com/iMuath/Proposely/actions).

Run the same checks locally:

```bash
pnpm test
pnpm build
```

The static production site is generated in `dist/`. The GitHub Pages project site uses the `/Proposely/` base path; local builds retain the default root path.

## Project structure

```text
src/
  main.js          App interface and interactions
  i18n.js          English and Arabic translations
  proposal.js      Proposal data, calculations, and localized formatting
  pdf.js           PDF export and Arabic font handling
  logos.js         Logo validation and image normalization
  logo-layout.js   Independent logo sizing and direction-aware placement
  themes.js        Proposal visual themes
public/
  fonts/           Bundled Arabic font and license
  manus-routes.json
tests/
  proposal.test.js
.github/
  workflows/ci.yml GitHub Actions tests, build, and Pages deployment
```

## Data and accuracy

Proposely does not require an account, application server, or database. Proposal content and uploaded logos are handled in the browser. Review names, quantities, rates, dates, discounts, payment terms, and custom conditions carefully, and inspect the exported PDF before sharing it. Invalid numeric input may resolve to zero.

## Publishing

Pushes to `main` are tested and deployed automatically to [GitHub Pages](https://imuath.github.io/Proposely/) after the required checks pass. The Manus-hosted version is also available above; future Manus updates require saving a project checkpoint and publishing it as a separate action, and automatic Manus publishing is disabled. You can also deploy the generated `dist/` directory to another static host.

## Technology

Vite, JavaScript ES modules, jsPDF, and pnpm.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development, localization, testing, and pull request guidance. Bug reports and feature requests can be submitted through the GitHub [issue forms](https://github.com/iMuath/Proposely/issues/new/choose).

## License

Proposely is proprietary software. The [`LICENSE`](LICENSE) file permits use of the deployed application as an end user only; it does not grant rights to the source code. The bundled Noto Naskh Arabic font has separate terms at [`public/fonts/OFL.txt`](public/fonts/OFL.txt).
