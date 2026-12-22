# Change-aware local testing (proposal)

Status: **proposal, not adopted.** Until the owner approves it, AGENTS.md section 6 stays in
force: run `npm run check` before every commit. Tracked as G-7 in
[DEVELOPMENT-BACKLOG.md](DEVELOPMENT-BACKLOG.md).

## Goal

Cut local test time for small changes while keeping the same protection. A full local run takes
about 1 to 2 minutes on the development PC (browser tests take most of it), and up to 3 or 4
minutes when the machine is busy. A documentation change does not need five browser projects.

## What does not change

- **GitHub CI runs the full suite on every pull request**: lint, Prettier, licences,
  `npm audit`, all unit tests and all browser projects. "Lint, format and tests" stays a
  required check on `main` and `feature/phase-2`. Nothing in this proposal skips or weakens it.
- Before a pull request that changes code, pages, styles, data or tooling, run the full
  `npm run check` and, for UI changes, `npm run qa:visual`.
- A failure in CI is never answered by a narrower local run.

## Local tiers by changed path

Work out the tier from `git diff --name-only origin/feature/phase-2...HEAD` plus uncommitted
changes. When files fall into several tiers, use the highest. Anything not listed is tier 4.

| Tier | Changed paths                                                                                                                 | Run locally before committing                                                                                                                                                              |
| ---- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0    | `*.md` outside public paths, `docs/**`                                                                                        | Prettier on changed files; relative-link check; `content-policy`, `repo-hygiene` and `build-site` unit tests                                                                               |
| 1    | Agent configuration: `.claude/**`, `.codex/**`, `.github/pull_request_template.md`                                            | Tier 0, plus JSON validity and the Bash/PowerShell mirror check for `.claude/settings.json`, and `codex execpolicy check` samples for `.codex/rules/**`                                    |
| 2    | UI: `index.html`, `styleguide/**`, `modules/**`, `assets/css/**`, `assets/js/components/**`, `assets/js/app.js`, fonts, icons | Lint; `design-*` unit tests; affected browser specs on `desktop-chromium` and `iphone`; full `npm run check` and `qa:visual` before the PR                                                 |
| 3    | Engines and data: `assets/js/core/**`, `assets/data/**`, `schemas/**`                                                         | Lint; all unit tests (`vitest run`; engine tests are fast); the player timing browser specs; original-artifact comparison in the Codex worktree (F-11); full `npm run check` before the PR |
| 4    | Tooling and everything else: `package*.json`, `*.config.js`, `scripts/**`, `.github/workflows/**`, `tests/unit/helpers.js`    | Full `npm run check`                                                                                                                                                                       |

Useful built-in options (installed versions: Vitest 5.1.2, Playwright 1.66.0):

- `npx vitest run --changed origin/feature/phase-2` runs the unit tests affected by changed files.
- `npx playwright test --only-changed=origin/feature/phase-2` runs only the changed spec files.
  It does not follow imports, so tiers 2 and 3 still name the specs to run.
- `npx playwright test --last-failed` re-runs only the failures after a fix.
- `npx playwright test --project=desktop-chromium` limits a run to one browser project.

## Proposed implementation (after approval)

A `scripts/check-changed.mjs` script and an `npm run check:changed` command. The script
classifies changed files by the table above, prints the tier and the commands, and runs them.
Unknown paths fall back to tier 4. It needs no new dependency. `package.json` and `scripts/` are
shared or Codex-owned (see [COMPONENT-OWNERSHIP.md](architecture/COMPONENT-OWNERSHIP.md)), so
it goes in a dedicated pull request reviewed by both agents. When it lands, AGENTS.md section 6
and the CLAUDE.md commands change to match.

## Risks

- **A narrower run misses an indirect effect.** Mitigations: the highest tier wins, unknown
  paths run everything, and CI still runs everything before any merge.
- **Classification drifts as folders are added.** The script's table is unit-tested, and a new
  top-level folder defaults to tier 4.
- **Local flakiness under load** (the known practice-player issue) is not hidden: tier 2 and 3
  runs still include the timing specs.
