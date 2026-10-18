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

| Command                | Description                           |
| ---------------------- | ------------------------------------- |
| `npm run format`       | Format all files with Prettier        |
| `npm run format:check` | Check formatting                      |
| `npm run lint`         | Check ESLint errors                   |
| `npm run lint:fix`     | Automatically fix lint errors         |
| `npm run typecheck`    | Check frontend and backend TypeScript |

## Configuration

| File                | Purpose                                 |
| ------------------- | --------------------------------------- |
| `.prettierrc.json`  | Shared formatting rules                 |
| `.prettierignore`   | Files excluded from formatting          |
| `eslint.config.mjs` | Shared ESLint and Airbnb-inspired rules |
| `.vscode/`          | Editor settings and extensions          |
| `.husky/pre-commit` | Pre-commit checks                       |

## Git Hooks

Husky and lint-staged automatically run ESLint and Prettier on staged files before each commit.

Commits are blocked if checks fail.

## Before Opening a PR

```bash
npm run format:check
npm run lint
npm run typecheck
```

All checks should pass before merging into `dev`.

## Editor Support

VS Code users get automatic formatting and ESLint fixes on save. Other editors can use the same tools through npm commands.
