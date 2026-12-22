# Component ownership

Who changes which files in Phase 2 (decision D-020). The owner can change anything. An agent
that needs a change in the other agent's area opens an issue describing it, and **the owning
agent implements it**. An agent edits the other agent's files only when the owner explicitly
authorises it for a named task (see "Coordinated changes" below). The rules are in AGENTS.md
section 12.

## Principle

- **Codex** owns everything that computes music, time or data: engines, services, schemas,
  CI/CD and the threat model.
- **Claude Code** owns everything that renders it: pages, modules, CSS, components, the design
  system and browser tests.
- New engines do not touch the DOM. New components do not compute frequencies, counts or
  timings; they consume engine output through the [interface contracts](INTERFACE-CONTRACTS.md)
  once v0.1 is approved (G-5).
- Phase 1 code that predates these rules (`theme-init.js`, the playback loop in `player.js`,
  direct imports from components into engines) keeps working until its migration task lands
  (AGENTS.md section 12, rule 5).
- The Phase 1 engines were written by Claude Code. Since 2026-12-21 Codex owns them. Claude
  Code requests changes to them through an issue, or through a contract pull request in G-5.

## Codex: core engineering and platform

| Path                                                                  | Notes                                                                    |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `assets/js/core/**`                                                   | sruti, tala, notation, scheduler, audio, storage, theme-init (see below) |
| `assets/js/core/raga/**`, `exercise/**`, `konnakol/**`, `playback/**` | New engines (Phase 2)                                                    |
| `assets/js/core/gamaka/**`, `pitch/**`                                | Later phases                                                             |
| `assets/js/services/**`                                               | Repositories, progress, auth and platform adapters                       |
| `assets/data/music/**`                                                | Machine data; every file needs a register entry                          |
| `schemas/**`                                                          | JSON Schemas and their validation tests; see "Schemas and contracts"     |
| `supabase/**`                                                         | Design only until the owner approves a service                           |
| `tests/unit/core/**`, `tests/unit/services/**`                        | Engine tests                                                             |
| `tests/unit/{audio,notation,scheduler,sruti,storage,tala}.test.js`    | Existing engine tests (may move to `core/`)                              |
| `.github/workflows/**`                                                | CI and deploy                                                            |
| `scripts/build-site.mjs`, `scripts/check-licenses.mjs`                | Deploy allowlist and licence check                                       |
| `docs/security/**`, `docs/DEPLOYMENT.md`                              | Threat model, release process                                            |

`assets/js/core/theme-init.js` applies the saved theme before first paint. It is UI behaviour,
and the plan proposes moving it to Claude Code. Until the owner approves that, Codex owns it.

## Claude Code: frontend and integration

| Path                                                                   | Notes                                                  |
| ---------------------------------------------------------------------- | ------------------------------------------------------ |
| `index.html`, `styleguide/**`, `templates/**`                          | Pages, living styleguide, module template              |
| `modules/<slug>/**`                                                    | Module pages and their UI glue                         |
| `assets/css/**`, `assets/fonts/**`, `assets/icons/**`, `assets/img/**` | Design system assets                                   |
| `assets/js/app.js`, `assets/js/components/**`                          | `player.js` becomes a view over `core/playback/` (C-6) |
| `DESIGN.md`                                                            | Single source of truth for visual design and UX        |
| `tests/e2e/**`, `tests/unit/design-*.test.js`                          | Browser tests, design compliance                       |
| `scripts/visual-qa.mjs`                                                | Screenshots and audit                                  |
| `tests/fixtures/ui/**`                                                 | Synthetic fixtures for UI work                         |

## Shared files

Change only in a dedicated pull request, reviewed by the other agent and approved by the owner.

| File(s)                                                                                                                      | Why shared                                            |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `assets/js/contracts/**`                                                                                                     | The interface contracts (see "Schemas and contracts") |
| `AGENTS.md`, `CLAUDE.md`, any Codex-specific notes                                                                           | Rules for both agents                                 |
| `docs/architecture/**`, `docs/PRODUCT-ROADMAP.md`, `docs/PHASE-2-PLAN.md`                                                    | Plans and decisions                                   |
| `docs/DEVELOPMENT-BACKLOG.md`, `docs/HANDOVER.md`, `docs/handovers/**`                                                       | Status; each agent updates its own rows               |
| `content-register.json`, `docs/CONTENT-REGISTER.md`                                                                          | Rights; only the owner marks content `cleared`        |
| `modules.json`                                                                                                               | Navigation and the homepage are generated from it     |
| `package.json`, `package-lock.json`                                                                                          | Dependencies and scripts                              |
| `eslint.config.js`, `.prettierrc.json`, `vitest.config.js`, `playwright.config.js`                                           | Shared tooling                                        |
| `.gitignore`, `.prettierignore`, `README.md`, `.claude/settings.json`, `.github/pull_request_template.md`, `.codex/rules/**` | Repository-wide                                       |
| `tests/unit/helpers.js` and the content-policy, licensing, repo-hygiene, build-site and serve tests                          | Policy tests                                          |
| `scripts/serve.mjs`, `docs/SETUP.md`                                                                                         | Dev server and setup used by both                     |

Exceptions (AGENTS.md section 12, rule 3): an implementation pull request may update its own
backlog rows, its own handover notes and their `HANDOVER.md` index rows; add or update register
entries for content it adds (only the owner sets `cleared`); and register its own module in
`modules.json`.

## Schemas and contracts

| Area                                                             | Ownership                                   |
| ---------------------------------------------------------------- | ------------------------------------------- |
| Schema implementation and validation tests (`schemas/**`)        | Codex                                       |
| Schemas that define a cross-agent interface (consumed by the UI) | Codex, with review by Claude Code           |
| Breaking schema or contract changes                              | Owner approval before any dependant changes |
| `assets/js/contracts/**`                                         | Shared                                      |

## Coordinated changes

| Task | Change                                                                                      | Authorised                                                                                                                                                                                                                                                                                  |
| ---- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| X-4  | Codex moves the playback loop out of `assets/js/components/player.js` into `core/playback/` | **Approved by the owner, 2026-12-22 (D-025).** Codex may make the minimum changes to `player.js` needed to extract the playback engine. UI, musical behaviour and the X-3 regression tests are preserved. Claude Code reviews the changes before owner approval. C-6 then rebuilds the view |

Add a row here, approved by the owner, for any other task that needs to edit the other
agent's files.
