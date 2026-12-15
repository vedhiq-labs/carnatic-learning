# Deployment

## Flow

```
feature/<name> ──push──► Pull request ──► CI (lint, format, unit, browser tests)
                                             │
                          owner review and approval
                                             │
                                   merge into main
                                             │
                  Deploy workflow: CI again ► build _site/ ► GitHub Pages
```

- **Never** commit or push directly to `main`.
- **Never** merge without the project owner's approval.
- Production deploys only from `main`, only after CI passes.

## Workflows

| File                                 | Trigger                            | Does                                                               |
| ------------------------------------ | ---------------------------------- | ------------------------------------------------------------------ |
| `.github/workflows/ci.yml`           | Pull requests, manual, called      | `npm ci`, ESLint, Prettier, Vitest, Playwright (Chromium + WebKit) |
| `.github/workflows/deploy-pages.yml` | Push to `main`, manual (main only) | Runs CI, builds `_site/` from the allowlist, deploys to Pages      |

Only paths in `PUBLIC_PATHS` in `scripts/build-site.mjs` are published (`index.html`,
`modules.json`, `assets/`, `modules/`). Hidden files and the private content folders are always
skipped, and a unit test fails if any deployed file is not covered by a `cleared` content
register entry.

## Repository settings

These are GitHub settings, not files. They were applied at repository level on 2026-12-15;
organisation-wide policies were not changed. Changing them needs repository admin rights.

| Area           | Setting                                                                                      | Where                        |
| -------------- | -------------------------------------------------------------------------------------------- | ---------------------------- |
| `main` ruleset | "Protect main": require a pull request (0 approvals), block deletion and force pushes        | Settings → Rules → Rulesets  |
| `main` ruleset | Required status check **Lint, format and tests** (GitHub Actions), branch must be up to date | same ruleset                 |
| `main` ruleset | No bypass actors (admins follow the same rules)                                              | same ruleset                 |
| Branches       | Automatically delete head branches after merge                                               | Settings → General           |
| Security       | Dependabot alerts; secret scanning; push protection                                          | Settings → Advanced Security |
| Actions        | Only GitHub-owned actions allowed; full-SHA pinning required                                 | Settings → Actions → General |
| Actions        | Default `GITHUB_TOKEN` read-only; workflows cannot approve pull requests                     | Settings → Actions → General |
| Pages          | Source: GitHub Actions; HTTPS enforced                                                       | Settings → Pages             |
| Environment    | `github-pages` deploys only from `main`                                                      | Settings → Environments      |

**Approvals.** GitHub does not let anyone approve their own pull request. While the owner is the
only maintainer, required approvals are **0**: the owner's approval is the act of merging.
Raise it to 1 when a second reviewer joins.

**Allowed actions.** Because only GitHub-owned actions are allowed and SHA pinning is
required, any new action must be from `actions/*` or `github/*` and referenced by full
commit SHA with a version comment, or the workflow will not run. To update an action,
resolve the new tag's commit SHA (`gh api repos/actions/<name>/git/ref/tags/<tag>`).

## Verifying a deployment

1. Actions → Deploy to GitHub Pages → the latest run is green.
2. Open https://vedhiq-labs.github.io/carnatic-learning/.
3. Smoke test on a phone: the page loads, there is no sideways scrolling, and dark mode works.
   Once audio modules exist, also check Start/Stop, sound with the silent switch off and on
   (iPhone), and screen-lock behaviour. Record the results in the pull request.

## Rollback

Open a pull request that reverts the merge commit, get approval, and merge. The deploy workflow
publishes the reverted state. For an urgent manual rerun of a known-good commit, use
**Run workflow** on the deploy workflow from `main` after reverting.

## Release notes

Each merged pull request describes its user-visible changes. Tag milestones (for example
`v0.1.0` at the end of Phase 1) from `main` after deployment.
