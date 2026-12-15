# Local development setup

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
