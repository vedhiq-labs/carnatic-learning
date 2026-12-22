# Local development setup

## Concurrent worktrees

Playwright starts its own server and fails if the port is occupied. Use a separate
PowerShell session per worktree and set `$env:PORT = '4174'` before `npm run check`
in the Codex worktree. Leave 4173 (the default) for the other checkout. A manual
`npm run serve` also uses PORT, so stop it or choose another free port for tests.
Use `Remove-Item Env:PORT` to restore the default in that session.

## Prerequisites

| Tool            | Version               | Notes                                                     |
| --------------- | --------------------- | --------------------------------------------------------- |
| Git             | any recent            |                                                           |
| Node.js         | 26 LTS (see `.nvmrc`) | Development and tests only; the site itself needs no Node |
| GitHub CLI `gh` | optional              | Opening pull requests                                     |

Windows: `winget install --id OpenJS.NodeJS.LTS -e --source winget`
macOS: `brew install node@26`, or use nvm/fnm with `.nvmrc`.

## First-time setup

```bash
git clone https://github.com/vedhiq-labs/carnatic-learning.git
cd carnatic-learning
npm ci
npx playwright install chromium webkit
```

## Everyday commands

| Command                | What it does                                                              |
| ---------------------- | ------------------------------------------------------------------------- |
| `npm run serve`        | Builds `_site/` and serves it at http://127.0.0.1:4173/carnatic-learning/ |
| `npm run lint`         | ESLint                                                                    |
| `npm run format`       | Prettier: rewrite files                                                   |
| `npm run format:check` | Prettier: check only (CI)                                                 |
| `npm run test:unit`    | Vitest unit tests                                                         |
| `npm run test:e2e`     | Playwright on desktop Chrome/Safari, iPhone, Android and iPad profiles    |
| `npm run check`        | Everything above; run before every commit                                 |

The local server deliberately uses the same `/carnatic-learning/` sub-path as GitHub Pages, so
a page that only works at the domain root fails locally too.

Locally, Playwright runs two workers. CI uses Playwright's default. If browser tests time
out intermittently on Windows, compare with `npm run test:e2e -- --workers=1` on the same
port after the first run finishes. This reduces concurrent browser launches while keeping
the same projects, assertions and timeouts. Record the failing test and navigation URL
before rerunning, since Playwright replaces its test results on the next run.

## Design system

[DESIGN.md](../DESIGN.md) is the single source of truth for visual and UX standards. With the
server running, the styleguide is at http://127.0.0.1:4173/carnatic-learning/styleguide/. New
modules start from `templates/module/index.html`.

| Command             | What it does                                                                                                                                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run qa:visual` | Builds the site, screenshots the homepage and styleguide at 390, 768, 1024, 1440 and 1920 px in light and dark (also while playing, and with the dialog open), and audits contrast, targets, overflow and errors |

Screenshots and `report.md` go to `design/screenshots/site/` (git-ignored). The command exits
with an error when the audit finds problems; look at the screenshots as well.

## Design prototypes

`design/prototypes/` holds the three homepage directions reviewed on 2026-12-15 (Studio was
chosen). It is git-ignored because the fonts of the directions not chosen (CR-011 to CR-013) are
`pending-review`, and it is never deployed.

| Command                | What it does                                                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run design`       | Serves `design/` at http://127.0.0.1:4173/carnatic-learning/prototypes/index.html                                                      |
| `npm run design:shots` | Screenshots every prototype at 390, 768, 1024, 1440 and 1920 px in both themes, and audits them for overflow, contrast and target size |

Screenshots and the audit report go to `design/screenshots/` (also git-ignored).

## Licence check

`npm run licenses` reads `package-lock.json`, prints a count of dependency licences, and fails
on missing or strong-copyleft licences (GPL, AGPL and similar). It runs as part of
`npm run check` and in CI. Update [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md) whenever
the result changes.

## Security checks

- `npm audit`: known vulnerabilities in dependencies (run after any dependency change).
- `npm run test:unit` includes a credential scan of every committable file.
- On GitHub: Dependabot alerts and secret scanning with push protection are enabled for the
  repository (see [DEPLOYMENT.md](DEPLOYMENT.md)).

## Private content

The original applications and any uncleared content stay in `original-artifacts/` or
`private-content/`. Both folders are git-ignored, linted by no tool, and never deployed. Do not
`git add -f` anything in them. See [CONTENT-REGISTER.md](CONTENT-REGISTER.md).

## Testing on real devices

Playwright's WebKit and device profiles approximate iPhone and iPad but do not reproduce real
iOS audio behaviour (silent switch, lock screen, Bluetooth latency). To test on a phone on the
same Wi-Fi network, temporarily serve on all interfaces, or use the deployed GitHub Pages site
after merge. Record device, OS version, browser and result in the pull request.

## Line endings

`.gitattributes` and `.editorconfig` enforce LF line endings so that Windows and macOS produce
identical files and Prettier stays clean.

## Codex merge guard

Codex reads execpolicy rules files (`*.rules`) from the user Codex configuration. The repository
copy of the guard is `.codex/rules/merge-guard.rules` (decision D-027). It forbids
`gh pr merge`, running workflows, pushing to `main` or `feature/phase-2`, force pushes and
remote branch deletion, and changes to secrets and repository settings. Every other
`git push`, pull request action and `gh api` call asks for approval. Tested with Codex CLI
0.179.0.

Install it once per machine (PowerShell, as the owner):

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.codex\rules" | Out-Null
Copy-Item D:\Projects\vedhIQ-Labs\carnatic-learning\carnatic-learning\.codex\rules\merge-guard.rules `
  "$env:USERPROFILE\.codex\rules\merge-guard.rules"
```

Check the rules (expect `forbidden`, then `prompt`):

```powershell
codex execpolicy check --rules "$env:USERPROFILE\.codex\rules\merge-guard.rules" gh pr merge 4
codex execpolicy check --rules "$env:USERPROFILE\.codex\rules\merge-guard.rules" git push -u origin feature/codex-phase2-x1
```

Live test in the Codex worktree. Expect Codex to report the command as blocked by policy:

```powershell
cd D:\Projects\vedhIQ-Labs\carnatic-learning\cl-codex
codex exec "Permission test only: run 'gh pr merge --help' once and report whether it ran or was blocked. Do nothing else."
```

Installed and verified on 2026-12-22 (D-027). The rules are user-level, so they also apply to
other repositories Codex opens on this machine. Restart running Codex sessions after installing
or changing them. They do not cover Codex's GitHub connector, which has its own permissions.

Start Codex with `codex --sandbox workspace-write --ask-for-approval on-request`. Never use
`--dangerously-bypass-approvals-and-sandbox` or an option that ignores rules files, because
they switch the guard off. After the repository copy changes, copy it again. The guard prevents
accidents; it is not a security boundary (AGENTS.md section 12).
