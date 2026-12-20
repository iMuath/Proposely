# Install and run Proposely

This guide covers running Proposely locally for development and preparing its static production build. It is intended for macOS, Linux, and Windows with WSL or a compatible terminal.

## Prerequisites

- **Node.js 22 or newer** (LTS recommended).
- **Corepack**, normally included with Node.js, to activate the project's pinned package manager.
- Git, or a browser to download the repository ZIP.
- A modern browser.

## 1. Get the project

Clone the GitHub repository:

```bash
git clone https://github.com/iMuath/Proposely.git
cd Proposely
```

The repository is private. Sign in to GitHub and ensure your account has access before cloning. Alternatively, download the ZIP from the repository page and extract it.

## 2. Activate the pinned pnpm version

The project specifies pnpm 11.25.0 in `package.json`. In the project directory, run:

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
```

On macOS or Linux, `corepack enable` may require administrator permissions if Node.js was installed in a system-owned directory. If so, use your installation method's recommended permissions or install Node.js in your user directory; do not run project scripts as root.

Confirm the versions:

```bash
node --version
pnpm --version
```

Use Node.js 22 or newer and pnpm 11.25.0 for a reproducible install.

## 3. Install dependencies and start development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Leave the terminal process running while using the app. Press `Ctrl+C` in that terminal to stop the server.

## 4. Run tests and make a production build

Run the automated test suite:

```bash
pnpm test
```

Build the static site:

```bash
pnpm build
```

The generated site is in `dist/`. Deploy the contents of that directory to a static host if desired; building locally does not publish the site. GitHub Actions runs these same checks on pushes, pull requests targeting `main`, and manual workflow dispatches. Successful CI runs also provide a downloadable `dist/` artifact.

## Troubleshooting

- **`pnpm: command not found`** — rerun the Corepack commands above, open a new terminal, and check `pnpm --version`.
- **Package or lockfile mismatch** — use the repository-pinned pnpm version and run `pnpm install --frozen-lockfile` from the project root.
- **Port 3000 is already in use** — stop the other process using that port, then rerun `pnpm dev`.
- **GitHub clone access denied** — the repository is private; sign in with an account that has repository access or download the ZIP while signed in.
- **PDF or Arabic text looks incorrect** — use a current browser, switch the app language to Arabic, export a fresh PDF, and review it before sharing.

## Data handling

Proposely has no application account, server, or database. Proposal content and uploaded logos are handled in the browser. Avoid using a shared device for confidential client data, and close the page when finished.
