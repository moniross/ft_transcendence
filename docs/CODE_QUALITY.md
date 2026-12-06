# Code Quality

Shared formatting and linting setup for frontend and backend.

## Setup

Requires Docker, Docker Compose, Node.js 24, and npm.

Start the application:

```bash
make
```

Install root development tools:

```bash
npm ci
```

## Commands

Run from the project root:

| Command                | Description                               |
| ---------------------- | ----------------------------------------- |
| `npm run format`       | Format all files with Prettier            |
| `npm run format:check` | Check formatting                          |
| `npm run lint`         | Check ESLint errors                       |
| `npm run lint:fix`     | Automatically fix lint errors             |
| `npm run typecheck`    | Check frontend and backend TypeScript     |
| `npm run secrets:scan` | Scan the files in the project for secrets |

## Configuration

| File                 | Purpose                                 |
| -------------------- | --------------------------------------- |
| `.prettierrc.json`   | Shared formatting rules                 |
| `.prettierignore`    | Files excluded from formatting          |
| `eslint.config.js`   | Shared ESLint and Airbnb-inspired rules |
| `.vscode/`           | Editor settings and extensions          |
| `.husky/pre-commit`  | Pre-commit checks                       |
| `.secretlintrc.json` | Secretlint rules                        |

## Git Hooks

Husky and lint-staged automatically run Secretlint, ESLint and Prettier on staged files before each commit.

Commits are blocked if checks fail.

## Secret Scanning

Application credentials live only in the git-ignored `.env`, and the local TLS keys in `nginx/ssl/` are ignored too; `.env.example` lists the variables without values.

Three checks keep secrets out of the repository:

- **Before each commit**, [Secretlint](https://github.com/secretlint/secretlint) checks the staged files and blocks the commit if a file is recognisable as a credential: a GitHub, Stripe, Slack or npm token, a private key, or a URL with a password. Secrets in a project's own format, such as a long `ACCESS_TOKEN_SECRET` value, are not caught here.
- **`npm run secrets:scan`** runs Secretlint on every tracked and untracked file that `.gitignore` does not exclude, so the local `.env` is never read. Secretlint's own config file is the one exception.
- **In CI**, every PR and push to `dev` runs Secretlint over the files git tracks, then [Gitleaks](https://github.com/gitleaks/gitleaks) over **every ref of a bare mirror, merge commits included**, with matched values redacted in the log. Listing files with git means an edit to `.gitignore` cannot hide one, and the bare mirror has no working tree, so a `.gitattributes` there cannot mark every diff as binary. Gitleaks runs on the full history each time, so a secret that reached `dev` through a merge is still found, whether it arrived on a branch or was written while resolving a conflict. A value in the project's own format, such as an `ACCESS_TOKEN_SECRET`, is caught only when its shape matches a known rule, such as `generic-api-key`; do not rely on that, and keep such values in `.env`. The job fails if a `.gitleaks.toml`, `.gitleaksignore`, `.secretlintignore` or `.gitattributes` is committed, so no committed config can silence the scan.

If a secret is ever found, rotate it first; removing it from git does not make it safe again.

## Before Opening a PR

```bash
npm run format:check
npm run lint
npm run typecheck
npm run secrets:scan
```

All checks should pass before merging into `dev`.

## Editor Support

VS Code users get automatic formatting and ESLint fixes on save. Other editors can use the same tools through npm commands.
