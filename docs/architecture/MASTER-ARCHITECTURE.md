# Master architecture: Sangeetha Sagaram

Sangeetha Sagaram — A VedhIQ Labs Product. The repository, its URL (`/carnatic-learning/`) and
the storage namespace (`vedhiq.carnatic.*`) keep their original names (decision D-018).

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

## Current state (design system, 2026-12-15)

Phase 0 laid the foundation (tooling, CI/CD, content register). The site shell and design
system are now in place; see [DESIGN.md](../../DESIGN.md) for the visual and UX standards. The two
original applications are **not** in the repository; their musical behaviour was re-implemented
in `assets/js/core/` and is pinned by regression tests. See
[CONTENT-REGISTER.md](../CONTENT-REGISTER.md).

```
carnatic-learning/
├── index.html                 homepage: practice player, first steps, tools, course
├── styleguide/                living catalogue of tokens and components (noindex)
├── templates/module/          starting page for new modules (not deployed)
├── modules.json               module registry (empty)
├── DESIGN.md                  design system: single source of truth
├── assets/
│   ├── css/                   tokens.css · base.css · components.css · layout.css
│   ├── fonts/                 Baloo 2 and Atkinson Hyperlegible Next (+ OFL.txt)
│   ├── icons/icons.svg        original icon sprite
│   ├── img/favicon.svg
│   ├── data/demo/             cleared demonstration exercise (CR-010)
│   └── js/
│       ├── app.js             starts components from data attributes
│       ├── core/              theme-init · storage · sruti · tala · notation · scheduler · audio
│       └── components/        player · tala-strip · hand · notation-view · sruti-select ·
│                              swara-picker · tabs · dialog · theme-toggle
├── content-register.json      content rights register (enforced by tests)
├── scripts/                   build-site, serve, visual-qa, licence check
├── tests/unit/                Vitest: musical regression, design tokens and compliance,
│                              content policy, build, server, hygiene
├── tests/e2e/                 Playwright: homepage, keyboard, player timing, audits
├── docs/                      architecture, setup, deployment, content register
├── .github/workflows/         ci.yml, deploy-pages.yml
├── AGENTS.md, CLAUDE.md       permanent standards
└── original-artifacts/        LOCAL ONLY, git-ignored (uncleared content)
```

### Core library

| File                 | Responsibility                                                          |
| -------------------- | ----------------------------------------------------------------------- |
| `core/sruti.js`      | Kattai table, Sa frequency, swara frequencies                           |
| `core/tala.js`       | Talas, angas, per-count hand actions, speeds                            |
| `core/notation.js`   | Parses exercises (karvai `,`, upper octave `'`), raga semitones         |
| `core/scheduler.js`  | Builds the event list (lead-in, speeds, karvai) and the look-ahead loop |
| `core/audio.js`      | Web Audio graph: master gain, volume buses, clicks, notes, drone        |
| `core/storage.js`    | Namespaced `localStorage` (`vedhiq.carnatic.<module>.<key>`)            |
| `core/theme-init.js` | Applies the saved theme before first paint (classic script)             |

Components are configured by data attributes and started by `app.js`, so pages contain no
inline script. `components/player.js` documents the player contract.

## Target structure

Still to come (Phase 2 onwards): harmonium, violin and tanpura voices, a keyboard view, raga
data and the modules themselves.

```
assets/
  fonts/                       self-hosted fonts + OFL.txt
  css/      tokens.css · base.css · components.css · layout.css
  js/core/
    audio/  engine.js · scheduler.js · click.js · harmonium.js · violin.js · tanpura.js
    tala.js · hand.js · keyboard.js · notation.js · sruti.js · raga.js
    storage.js · wakelock.js · ios-audio.js
  js/components/  site-header.js · site-footer.js
  data/     ragas.json · talas.json
modules/
  <slug>/   index.html · app.js · data/
```

## Phase 2: parallel development

From Phase 2, two AI agents work in parallel under the owner's direction (decisions D-020 and
D-021):

- **Codex** owns the shared musical engines and the platform (`assets/js/core/**`, services,
  data schemas, workflows, threat model).
- **Claude Code** owns presentation and integration (pages, modules, CSS, components, design
  system, browser tests).

Engines never touch the DOM; components never compute frequencies, counts or timings. The two
sides meet only through versioned interface contracts. See:

| Document                                            | Contents                                   |
| --------------------------------------------------- | ------------------------------------------ |
| [COMPONENT-OWNERSHIP.md](COMPONENT-OWNERSHIP.md)    | Who owns which files; shared files         |
| [INTERFACE-CONTRACTS.md](INTERFACE-CONTRACTS.md)    | Contracts between engines and UI (G-5)     |
| [DECISIONS.md](DECISIONS.md)                        | Decision log                               |
| [THREAT-MODEL.md](../security/THREAT-MODEL.md)      | Security and privacy risks, now and later  |
| [PRODUCT-ROADMAP.md](../PRODUCT-ROADMAP.md)         | Phases, product areas and platforms        |
| [DEVELOPMENT-BACKLOG.md](../DEVELOPMENT-BACKLOG.md) | Tasks, owners, dependencies and status     |
| [HANDOVER.md](../HANDOVER.md)                       | Current state and handover notes           |
| [TESTING-STRATEGY.md](../TESTING-STRATEGY.md)       | Change-aware local testing (proposal, G-7) |
| [PHASE-2-PLAN.md](../PHASE-2-PLAN.md)               | The approved Phase 2 plan (2026-12-21)     |

Branch model: each agent works in its own Git worktree and branch, and opens pull requests
into the integration branch `feature/phase-2`. The owner reviews and merges those, then opens
one pull request from `feature/phase-2` into `main` at the end of the phase. Merging into
`main` deploys to production, so only the owner merges. This is a procedural rule; GitHub does
not enforce it (see the enforcement table in AGENTS.md section 12).

Phase 2 scope (D-022): design and musical foundations (Music Lab, Laya Studio, Raga Index with
72 melakartas, local-only My Learning, Kids Zone shell). No accounts, backend or remote data;
authentication is designed in Phase 3 after the threat model.

## Module contract

A module:

1. lives in `modules/<slug>/` and is reached by a relative link from the homepage;
2. is registered in `modules.json` with its slug, title, description, level and status;
3. starts from `templates/module/index.html` and complies with [DESIGN.md](../../DESIGN.md)
   (shell, tokens, shared music components; section 10 lists the checks);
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

Decisions are recorded in [DECISIONS.md](DECISIONS.md). Add a row there for every
significant decision; do not record decisions in this file.
