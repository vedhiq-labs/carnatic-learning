# Component ownership

Who changes which files in Phase 2 (decision D-020). The owner can change anything. An agent
that needs a change in the other agent's area opens an issue or a small pull request against
that area. It does not edit the file on its own branch.

## Principle

- **Codex** owns everything that computes music, time or data: engines, services, schemas,
  CI/CD and the threat model.
- **Claude Code** owns everything that renders it: pages, modules, CSS, components, the design
  system and browser tests.
- Engines never touch the DOM. Components never compute frequencies, counts or timings; they
  consume engine output through the [interface contracts](INTERFACE-CONTRACTS.md).
- The Phase 1 engines were written by Claude Code. Since 2026-12-21 Codex owns them. Claude
  Code changes them only through a contract pull request.

## Codex: core engineering and platform

| Path                                                                  | Notes                                                                    |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `assets/js/core/**`                                                   | sruti, tala, notation, scheduler, audio, storage, theme-init (see below) |
| `assets/js/core/raga/**`, `exercise/**`, `konnakol/**`, `playback/**` | New engines (Phase 2)                                                    |
| `assets/js/core/gamaka/**`, `pitch/**`                                | Later phases                                                             |
| `assets/js/services/**`                                               | Repositories, progress, auth and platform adapters                       |
| `assets/data/music/**`                                                | Machine data; every file needs a register entry                          |
| `schemas/**`                                                          | JSON Schemas for data files                                              |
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

| File(s)                                                                                             | Why shared                                        |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `assets/js/contracts/**`, `schemas/**`                                                              | The interface contracts                           |
| `AGENTS.md`, `CLAUDE.md`, any Codex-specific notes                                                  | Rules for both agents                             |
| `docs/architecture/**`, `docs/PRODUCT-ROADMAP.md`, `docs/PHASE-2-PLAN.md`                           | Plans and decisions                               |
| `docs/DEVELOPMENT-BACKLOG.md`, `docs/HANDOVER.md`, `docs/handovers/**`                              | Status; each agent updates its own rows           |
| `content-register.json`, `docs/CONTENT-REGISTER.md`                                                 | Rights; only the owner marks content `cleared`    |
| `modules.json`                                                                                      | Navigation and the homepage are generated from it |
| `package.json`, `package-lock.json`                                                                 | Dependencies and scripts                          |
| `eslint.config.js`, `.prettierrc.json`, `vitest.config.js`, `playwright.config.js`                  | Shared tooling                                    |
| `.gitignore`, `.prettierignore`, `README.md`, `.claude/settings.json`                               | Repository-wide                                   |
| `tests/unit/helpers.js` and the content-policy, licensing, repo-hygiene, build-site and serve tests | Policy tests                                      |
| `scripts/serve.mjs`, `docs/SETUP.md`                                                                | Dev server and setup used by both                 |

In `DEVELOPMENT-BACKLOG.md` and the handover notes, each agent updates only the rows and notes
for its own tasks.
