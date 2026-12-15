# Architecture

## Overview

The site is static and multi-page, served by GitHub Pages at
`https://vedhiq-labs.github.io/carnatic-learning/`. It is built from plain HTML, CSS and
JavaScript ES modules, with no build step and no framework. A central homepage links to
independent learning modules, which share a common design system and core library.

```
Homepage (index.html) ──► module cards and navigation, generated from modules.json
   │
   ├── Shared library (assets/)
   │     css/         design tokens, base styles, components
   │     js/core/     audio engine · tala · hand · keyboard · notation · sruti
   │                  raga data · storage · wake lock · iOS audio helpers
   │     js/components/  <vq-site-header>, <vq-site-footer>
   │     data/        ragas.json, talas.json (cleared content only)
   │
   └── Modules (modules/<slug>/)
         index.html · app.js · data/*.json
         Each module is independent and uses only assets/ and its own folder.
```

## Current state (Phase 0)

Phase 0 contains the foundation only: tooling, CI/CD, the content register and a placeholder
homepage. The two original applications are **not** in the repository; see
[CONTENT-REGISTER.md](CONTENT-REGISTER.md).

```
carnatic-learning/
├── index.html                 placeholder homepage
├── modules.json               module registry (empty)
├── assets/css/site.css        site tokens and base styles
├── assets/img/favicon.svg
├── content-register.json      content rights register (enforced by tests)
├── scripts/build-site.mjs     builds _site/ from the public allowlist
├── scripts/serve.mjs          local server using the GitHub Pages sub-path
├── tests/unit/                Vitest: content policy, build, server, hygiene
├── tests/e2e/                 Playwright: desktop, iPhone, Android, tablet
├── docs/                      architecture, setup, deployment, content register
├── .github/workflows/         ci.yml, deploy-pages.yml
├── AGENTS.md, CLAUDE.md       permanent standards
└── original-artifacts/        LOCAL ONLY, git-ignored (uncleared content)
```

## Target structure

```
assets/
  fonts/baloo2/                self-hosted Baloo 2 + OFL.txt
  css/      tokens.css · base.css · components.css · practice.css
  js/core/
    audio/  engine.js · scheduler.js · click.js · harmonium.js · violin.js · tanpura.js
    tala.js · hand.js · keyboard.js · notation.js · sruti.js · raga.js
    storage.js · wakelock.js · ios-audio.js
  js/components/  site-header.js · site-footer.js
  data/     ragas.json · talas.json
modules/
  <slug>/   index.html · app.js · data/
```

## Module contract

A module:

1. lives in `modules/<slug>/` and is reached by a relative link from the homepage;
2. is registered in `modules.json` with its slug, title, description, level and status;
3. uses the shared header and footer, and the design tokens;
4. stores settings only under `vedhiq.carnatic.<slug>.*` in `localStorage`;
5. keeps all musical content in `data/` files, each covered by a `cleared` register entry;
6. ships tests for its calculations (frequencies, tala counts, sequencing, timings);
7. never imports from another module; anything shared moves to `assets/`.

## Audio design (from the original apps, to be preserved)

- Sound is synthesised with the Web Audio API: there are no audio files.
- A look-ahead scheduler (25 ms timer, 150 ms horizon) schedules events on the audio clock.
- Separate gain buses for metronome, melody and drone, using a squared volume curve.
- Sa frequency = 261.63 Hz × 2^((sruti offset + fine cents / 100) / 12).
- The visual cursor follows the audio clock through `requestAnimationFrame`.
- A screen wake lock is held while playing.

Phase 2 extraction must keep these numbers bit-for-bit, verified by regression tests written
against the original behaviour first.

## Security

- Public pages carry a Content-Security-Policy meta tag (`default-src 'self'`, no inline
  script). Module pages that still set inline `style` attributes from script will need
  `style-src 'unsafe-inline'` until refactored; document any such relaxation here.
- No runtime third-party requests; fonts are self-hosted.
- Deployment uses an allowlist (`scripts/build-site.mjs`): docs, tests, tooling and
  git-ignored content can never be published.

## Decision log

| #     | Date       | Decision                                                                                         | Reason                                                                 |
| ----- | ---------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| D-001 | 2026-12-15 | Plain HTML/CSS/JS modules, no framework, no build step                                           | Matches the originals; zero cost; GitHub Pages serves files as-is      |
| D-002 | 2026-12-15 | Wrapper-first: ship the originals in a shared shell before refactoring                           | Delivers early with no risk to behaviour                               |
| D-003 | 2026-12-15 | Uncleared content stays out of Git history; enforced by tests                                    | The repository is public; history rewrites are unreliable              |
| D-004 | 2026-12-15 | Deploy from an allowlist via GitHub Actions, not from a branch folder                            | Prevents accidental publication; CI gates production                   |
| D-005 | 2026-12-15 | Node.js 26 LTS for development only; exact-pinned dev dependencies                               | Reproducible tooling; nothing extra shipped to users                   |
| D-006 | 2026-12-15 | Local server and tests use the `/carnatic-learning/` sub-path                                    | Catches absolute-path bugs before production                           |
| D-007 | 2026-12-15 | Light/dark via `prefers-color-scheme` media queries, not only `light-dark()`                     | iOS Safari before 17.5 lacks `light-dark()`                            |
| D-008 | 2026-12-15 | No custom 404 page for now                                                                       | It would need absolute paths; GitHub's default 404 is acceptable       |
| D-009 | 2026-12-15 | Application code is proprietary (LICENSE, `UNLICENSED`); no open-source licence                  | Owner decision; musical content ownership recorded separately per item |
| D-010 | 2026-12-15 | Pin GitHub Actions to commit SHAs; least-privilege permissions; licence and audit checks in CI   | Supply-chain hardening at zero cost                                    |
| D-011 | 2026-12-15 | Modules run on original or cleared demonstration exercises until book-derived content is cleared | Keeps the site functional without publishing uncleared content         |
