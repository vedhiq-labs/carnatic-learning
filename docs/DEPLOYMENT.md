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

## One-time repository settings (owner)

These are GitHub settings, not files, and need repository admin rights:

1. **Pages source.** Settings → Pages → Build and deployment → Source: **GitHub Actions**.
2. **Protect `main`** (recommended; free for public repositories). Settings → Rules → add a
   ruleset for `main`:
   - require a pull request before merging;
   - require the status check **Lint, format and tests** to pass;
   - block force pushes and deletion.

   GitHub does not let anyone approve their own pull request. While the owner is the only
   maintainer, set required approvals to **0**: the owner's approval is the act of merging.
   Raise it to 1 when a second reviewer joins.

3. **Environment.** The `github-pages` environment is created automatically on first deploy.
   Optionally restrict it to the `main` branch.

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
