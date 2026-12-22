# Phase 2 plan: Sangeetha Sagaram parallel development

Status: **direction approved by the owner on 2026-12-21 (D1, D2, D11, D12, D13; see section
15).** Prepared by Claude Code on 2026-12-21 from `feature/phase-2` at `079a1bd`, and committed
in G-2 as the baseline record. Sections 1 to 3 describe the repository on that date. Live task
status is in [DEVELOPMENT-BACKLOG.md](DEVELOPMENT-BACKLOG.md), decisions in
[DECISIONS.md](architecture/DECISIONS.md) (plan refs. D1 to D13 map to D-018 onwards).
Budget: strictly £0.

---

## 1. Git status and branch information

| Item                  | State                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------- |
| Current branch        | `feature/phase-2`, tracking `origin/feature/phase-2`, clean                           |
| Commit                | `079a1bd` (merge of PR #2), identical to `main`                                       |
| Remote branches       | `main`, `feature/phase-2`                                                             |
| Worktrees             | One: `D:\Projects\vedhIQ-Labs\carnatic-learning\carnatic-learning`                    |
| Pull requests         | #1 Phase 0 (merged 2026-12-15), #2 Phase 1 (merged 2026-12-21). None open             |
| Production            | https://vedhiq-labs.github.io/carnatic-learning/ deployed from `079a1bd`, 2026-12-21  |
| `main` protection     | Ruleset "Protect main": PR required (0 approvals), CI check required, no force/delete |
| Repository visibility | **Public** (see decision D4)                                                          |

## 2. Completed development phases

| Phase | PR  | Delivered                                                                                      |
| ----- | --- | ---------------------------------------------------------------------------------------------- |
| 0     | #1  | Tooling (ESLint, Prettier, Vitest, Playwright), CI/CD, content register, licensing, repo rules |
| 1     | #2  | Studio design system, site shell, homepage practice player, styleguide, module template, core  |
|       |     | music library re-implemented from the original apps with regression tests                      |
| 2     | —   | **Not started.** `feature/phase-2` has no commits beyond `main`                                |

## 3. Existing application functionality (verified in code)

- **Homepage practice player:** Mayamalavagowla arohanam/avarohanam (demo, CR-010) in Adi
  tala; 2-count lead-in; tempo 30–120 bpm (step 2); 12 kattai sruti settings (default 1.5,
  C♯); speeds 1st, 2nd, 1st-then-2nd; toggles for tala clicks, swaras, drone and repeat;
  animated hand (clap, finger counts, wave); tala strip; notation highlighting; Space key.
- **Practice profiles:** child with parent (playful tone), adult beginner, musician, teacher.
- **Theme:** light/dark, saved per site; reduced motion respected.
- **Styleguide** (deployed, noindex) and **module template** (not deployed).
- **Placeholders only:** Sruti and drone, Tala trainer, Raga scales, Varisai and varnam
  practice ("In preparation"). `modules.json` is empty; there is no `modules/` folder.
- **Not present:** authentication, backend, database, user accounts, progress tracking,
  IndexedDB, PWA manifest or service worker, offline mode, any mobile wrapper.

## 4. Existing reusable musical engines (`assets/js/core/`)

| File           | What it does today                                                     | Limits                                           |
| -------------- | ---------------------------------------------------------------------- | ------------------------------------------------ |
| `sruti.js`     | Kattai table, `saHz(kattai, fineCents)`, `swaraHz(sa, semitone)`       | Complete for current needs                       |
| `tala.js`      | Anga model (`L`/`D`/`A`), per-count hand actions, speeds 1/2/4/8       | Only Adi tala published; no jati/nadai/chapu     |
| `notation.js`  | Parses `S R G M P D N`, `'` upper octave, `,` karvai; semitone lookup  | No lower octave, no durations, no gamaka/sahitya |
| `scheduler.js` | Pure event-timeline builder (lead-in, speeds, karvai); tempo limits    | One exercise at a time; no nadai, no syllables   |
| `audio.js`     | Web Audio: master gain 0.9, buses, clicks, harmonium-like voice, drone | No gamaka, no violin/tanpura voices              |
| `storage.js`   | `localStorage` namespaced `vedhiq.carnatic.<module>.<key>`             | No IndexedDB, no sync                            |

Coupling problem: `assets/js/components/player.js` (371 lines) contains both the playback
loop (look-ahead timer, audio-clock cursor) **and** the UI. It must be split before the two
agents can work on playback and UI independently (task X-4 / C-6).

Not yet ported from the original apps (local-only, uncleared, `original-artifacts/`): 12
melakarta ragas with harmonium keyboard, sarali/janta/dhattu varisai, saptha tala
alankarams, 24 varnams, violin gamaka model, wake lock, iOS audio helpers.

## 5. Design system status

- `DESIGN.md` is the single source of truth (Studio direction, decision D-012, 2026-12-15).
- Palette: **turmeric, kumkum and indigo**; fonts Baloo 2 + Atkinson Hyperlegible Next.
- Tokens, contrast, tokens-only CSS, shell, keyboard, 44 px targets and overflow are enforced
  by tests; `npm run qa:visual` covers 5 widths × 2 themes.

**Conflict with the brief:** the brief asks to "retain the approved sandalwood ivory, emerald
green, kumkum red, antique gold" identity and replace the name "Chandana Royal". Neither the
palette nor the name exists anywhere in the repository, its history or the local prototypes
(the Heritage prototype used peacock, brass and gold; it was not chosen). See D1 and D2.

**Resolved (2026-12-21):** the owner confirmed the traditional palette (sandalwood ivory,
emerald green, kumkum red, antique gold) replaces turmeric/kumkum/indigo, and the product name
is Sangeetha Sagaram. The change goes through `DESIGN.md` first (task C-1) and must pass the
contrast tests in both themes.

## 6. CI/CD and security configuration

- `ci.yml`: on every PR (any base branch): `npm ci`, ESLint, Prettier, licence check,
  `npm audit --audit-level=moderate`, Vitest, Playwright (Chromium + WebKit; desktop, iPhone,
  Android, tablet). Actions pinned to SHAs, `contents: read`, `persist-credentials: false`.
- `deploy-pages.yml`: push to `main` → CI → allowlisted build → GitHub Pages.
- Build allowlist: `index.html`, `modules.json`, `assets`, `modules`, `styleguide`; private
  folders and dot-files blocked; test fails if a deployed file lacks a `cleared` register entry.
- Strict CSP meta tag on public pages (`default-src 'self'`, `connect-src 'self'`, no inline
  script).
- Repository: Dependabot alerts, secret scanning, push protection, GitHub-owned actions only.
- Gaps: no CODEOWNERS, no CodeQL, no SBOM, no ruleset for `feature/phase-2`, approvals = 0
  (anyone holding the owner's GitHub token, including both agents, can technically merge).

## 7. Gap analysis against the target architecture

| #   | Area                           | Exists today                          | Gap                                                               |
| --- | ------------------------------ | ------------------------------------- | ----------------------------------------------------------------- |
| 1   | Music Lab (Sangeetha Abhyasam) | One demo scale in the homepage player | Exercise generator, raga selection, varisai/alankaram catalogue   |
| 2   | Laya Studio (Tala, Konnakol)   | Adi tala, hand, tala strip            | 35 suladi talas, chapu, pancha jati/nadai, konnakol engine and UI |
| 3   | Raga Index (Raga Kosham)       | One raga in a demo file               | Raga data model, 72 melakartas, janya validation workflow, UI     |
| 4   | Compositions                   | None                                  | Catalogue model, rights per item, UI                              |
| 5   | Lyrics and Notations           | Notation view (simple)                | Sahitya alignment, durations, gamaka marks, rights clearance      |
| 6   | Practice Studio                | Homepage player                       | Session builder, playback controller contract, loops, speeds      |
| 7   | Listening Library              | None                                  | Recording rights, hosting (storage costs), player                 |
| 8   | My Learning                    | None                                  | Progress model, local repository, dashboards; later sync          |
| 9   | Kids Zone                      | Playful tone, child profile           | Child-safe IA, games, privacy rules for children                  |
| 10  | Guru Studio                    | Teacher profile only                  | Roles, classes, assignments (needs auth + RLS)                    |
| 11  | Manodharma Studio              | None                                  | Depends on raga characteristics, gamaka, pitch detection          |
| 12  | Knowledge Library              | None                                  | Content model, authored articles, rights                          |
| —   | Auth / database / RLS          | None                                  | Provider-agnostic interfaces first; Supabase later (approval)     |
| —   | PWA                            | None                                  | Manifest, service worker, offline cache, install UX               |
| —   | Mobile (Capacitor)             | None                                  | Platform adapter interface only (no native work now)              |
| —   | Pitch detection, gamaka engine | None                                  | Research spike; later phase                                       |

## 8. Recommended ownership

Follows the brief. Two clarifications proposed:

- **Engines vs components.** Codex owns anything that computes music or time (`core/`).
  Claude owns anything that renders it (`components/`, pages, CSS). Engines never touch the
  DOM; components never compute frequencies, counts or timings.
- **Existing Phase 1 engines transfer to Codex.** Claude wrote them in Phase 1; from approval,
  Codex owns them and Claude changes them only through a contract PR.

## 9. Exact files and directories per agent

### Codex (core engineering and platform)

```
assets/js/core/**                 sruti, tala, notation, scheduler, audio, storage, theme-init*
assets/js/core/raga/**            NEW raga engine, melakarta generator
assets/js/core/exercise/**        NEW dynamic exercise generator (varisai, alankaram)
assets/js/core/konnakol/**        NEW
assets/js/core/gamaka/**          NEW (later)
assets/js/core/playback/**        NEW playback session (extracted from components/player.js)
assets/js/core/pitch/**           NEW (later)
assets/js/services/**             NEW auth, data repositories, progress, platform adapters
assets/data/music/**              NEW machine data (ragas.json, talas.json) – register entry each
schemas/**                        NEW JSON Schemas for data files
supabase/**                       NEW migrations, RLS policies (design only until approved)
tests/unit/core/**, tests/unit/services/**   (existing engine tests move here)
.github/workflows/**, scripts/build-site.mjs, scripts/check-licenses.mjs
docs/security/THREAT-MODEL.md, docs/DEPLOYMENT.md
```

\* `theme-init.js` is UI behaviour; propose moving it to Claude (see section 10).

### Claude (frontend and integration)

```
index.html, styleguide/**, templates/**
modules/<slug>/**                 NEW module pages and their UI glue (app.js)
assets/css/**, assets/fonts/**, assets/icons/**, assets/img/**
assets/js/app.js, assets/js/components/**   (player.js becomes a view over core/playback)
assets/js/core/theme-init.js      proposed transfer from core
DESIGN.md
tests/e2e/**, tests/unit/design-*.test.js, scripts/visual-qa.mjs
tests/fixtures/ui/**              NEW synthetic fixtures for UI work
```

## 10. Shared files requiring coordination

Change only in a dedicated PR reviewed by the other agent and approved by the owner:

| File(s)                                                                                              | Why shared                                    |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `assets/js/contracts/**` (NEW), `schemas/**`                                                         | The interface contracts themselves            |
| `AGENTS.md`, `CLAUDE.md`, future Codex-specific notes                                                | Rules for both agents                         |
| `docs/architecture/**`, `docs/PRODUCT-ROADMAP.md`, `docs/DEVELOPMENT-BACKLOG.md`, `docs/HANDOVER.md` | Plans and decisions                           |
| `content-register.json`, `docs/CONTENT-REGISTER.md`                                                  | Rights; only the owner marks `cleared`        |
| `modules.json`                                                                                       | Navigation and homepage are generated from it |
| `package.json`, `package-lock.json`                                                                  | Dependencies and scripts                      |
| `eslint.config.js`, `.prettierrc.json`, `vitest.config.js`, `playwright.config.js`                   | Shared tooling                                |
| `.gitignore`, `.prettierignore`, `README.md`                                                         | Repository-wide                               |
| `tests/unit/helpers.js`, `content-policy`, `licensing`, `repo-hygiene`, `build-site`, `serve` tests  | Policy tests                                  |
| `scripts/serve.mjs`                                                                                  | Dev server used by both test suites           |

Rule: an agent that needs a change in the other agent's area opens an issue or a small PR
against that area and does not edit it on its own branch.

## 11. Proposed shared interface contracts

Format: **JSDoc `@typedef` modules in `assets/js/contracts/`** (no runtime code beyond small
validators) plus **JSON Schema** for data files, checked by unit tests. No TypeScript build,
keeping decision D-001. Each contract carries `CONTRACT_VERSION` (semver). Breaking changes
need a contract PR approved by the owner before dependants change.

| Contract                  | Core shape (draft)                                                                                                                                                                                                                                                                                                                              | Producer → consumer |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| **Swara**                 | `{ id: 'S'\|'R1'\|'R2'\|'R3'\|'G1'…'N3'\|'P', letter, sthana, semitone 0–11, octave -1\|0\|1 }`; 16 names on 12 positions                                                                                                                                                                                                                       | Codex → Claude      |
| **Raga**                  | `{ id, names{primary, alternates[]}, kind 'melakarta'\|'janya', mela?, parentMela?, arohana[], avarohana[], vakra, characteristics?{jiva, nyasa, phrases, gamakaProfile}, popularity, validation{status 'generated'\|'reviewed'\|'owner-validated', by, date}, register 'CR-…' }` — a scale is not a raga until `characteristics` are validated | Codex → Claude      |
| **Sruti**                 | `{ kattai, fineCents, saHz }`; formula unchanged                                                                                                                                                                                                                                                                                                | Codex → Claude      |
| **Tala**                  | `{ id, name, family 'suladi'\|'chapu'\|'other', jati?, angas[{type L\|D\|A, counts}], aksharas, nadai 3\|4\|5\|7\|9 }`                                                                                                                                                                                                                          | Codex → Claude      |
| **Musical event**         | `{ t (audio-clock s), dur, kind 'lead'\|'count'\|'swara'\|'syllable'\|'gamaka'\|'avartanam'\|'end', count?{index, anga, action}, swara?{token, hz}, cursor?{line, pos}, speed }` — one timeline drives sound, notation, hand and syllables                                                                                                      | Codex → Claude      |
| **Exercise generation**   | `generate({ family 'sarali'\|'janta'\|'datu'\|'sthayi'\|'alankaram', index, raga, tala }) → Exercise`                                                                                                                                                                                                                                           | Codex → Claude      |
| **Notation**              | `Exercise { id, title, raga, tala, base, lines[{label, tokens[{swara, octave, matras, gamaka?, sahitya?}]}], source 'generated'\|'CR-…' }`; today's text format stays parseable                                                                                                                                                                 | Codex ↔ Claude      |
| **Playback**              | `createSession({ exercise, tala, sruti, tempo, speeds, sounds }) → { start(), pause(), resume(), stop(), setTempo(), setSounds(), on(kind, fn), state, now() }`; must start from a user gesture                                                                                                                                                 | Codex → Claude      |
| **Hand animation events** | `count` events plus `{ action 'clap'\|'wave'\|'f0'…'f4', next, leadMs }` so the large hand can anticipate                                                                                                                                                                                                                                       | Codex → Claude      |
| **Authentication**        | `AuthProvider { session(), signIn(method), signOut(), onChange(fn) }`; adapters: `guest` now, Supabase later, Entra later                                                                                                                                                                                                                       | Codex → Claude      |
| **User profile**          | `{ id, displayName, role 'learner'\|'guardian'\|'teacher', ageBand?, prefs{sruti, tempo, theme, tone} }`; minimal personal data                                                                                                                                                                                                                 | Codex ↔ Claude      |
| **Learning progress**     | `ProgressService { record(attempt), get(itemId), summary(period) }`; `Attempt { itemId, itemType, tempo, speed, duration, at }`                                                                                                                                                                                                                 | Codex → Claude      |
| **Data repository**       | `Repository<T> { get, list(query), put, remove }`; local (IndexedDB) first, Supabase later, Azure later                                                                                                                                                                                                                                         | Codex → Claude      |
| **Platform adapter**      | `{ audioUnlock(), wakeLock(), storage, online(), share(), haptics(), install() }`; web now, Capacitor later                                                                                                                                                                                                                                     | Codex → Claude      |

## 12. Parallel development backlog

Legend: **∥** can start immediately in parallel; **⧗** needs the named contract or task first.

### Phase 2.0: governance and contracts (≈ first week, mostly sequential)

| ID  | Owner  | Task                                                                                                                                                                                                                                                                                      | Dep.        |
| --- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| G-1 | Owner  | Decide D1, D2, D11, D12, D13 (**done 2026-12-21**); D3, D4, D6, D7, D9 still open, none blocks Phase 2.0                                                                                                                                                                                  | —           |
| G-2 | Claude | Restructure docs: move `docs/ARCHITECTURE.md` to `docs/architecture/MASTER-ARCHITECTURE.md`, decision log to `DECISIONS.md`; add `COMPONENT-OWNERSHIP.md`, `PRODUCT-ROADMAP.md`, `DEVELOPMENT-BACKLOG.md`, `HANDOVER.md`; update `AGENTS.md` (common rules) and `CLAUDE.md` (Claude role) | G-1         |
| G-3 | Codex  | `docs/security/THREAT-MODEL.md` (static site now; auth, RLS and children's data later)                                                                                                                                                                                                    | ∥ after G-1 |
| G-4 | Codex  | Test isolation per worktree: `PORT` from env in `playwright.config.js`, no cross-worktree server reuse                                                                                                                                                                                    | ∥           |
| G-5 | Both   | Contracts v0.1 in `assets/js/contracts/` + `INTERFACE-CONTRACTS.md`; Codex drafts engine contracts, Claude drafts UI-facing ones (playback events, hand events, profile prefs); owner approves                                                                                            | G-2         |
| G-6 | Owner  | Local merge guards (deny `gh pr merge` for both agents), worktrees created                                                                                                                                                                                                                | ∥           |

### Phase 2A: work that needs no new contract (start right after G-1)

| ID    | Owner  | Task                                                                                                                                                                                                                                                                 |
| ----- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C-1 ∥ | Claude | Sangeetha Sagaram brand: `DESIGN.md` proposal for the sandalwood ivory, emerald, kumkum and antique gold tokens (light and dark) with contrast results and prototype screenshots; product name in page text. Tokens change only after owner approval of the proposal |
| C-2 ∥ | Claude | Information architecture for the 12 areas: sitemap, navigation shell, "coming soon" states                                                                                                                                                                           |
| C-3 ∥ | Claude | Large animated tala hand (component, all actions, anticipation, reduced motion) on synthetic events                                                                                                                                                                  |
| C-4 ∥ | Claude | Page templates for catalogue/detail pages (Raga Index, compositions) on synthetic fixtures                                                                                                                                                                           |
| X-1 ∥ | Codex  | Melakarta generator: 72 ragas from the 6 × 6 × 2 rule, names per D9, exhaustive tests                                                                                                                                                                                |
| X-2 ∥ | Codex  | Tala engine: 7 suladi talas × 5 jatis (35), chapu talas, nadai; tests for every akshara count                                                                                                                                                                        |
| X-3 ∥ | Codex  | Behaviour-pinning tests for `components/player.js` playback (before any extraction)                                                                                                                                                                                  |

### Phase 2B: needs contracts v0.1 (G-5)

| ID    | Owner  | Task                                                                               | Dep.          |
| ----- | ------ | ---------------------------------------------------------------------------------- | ------------- |
| X-4 ⧗ | Codex  | Extract `core/playback/` session from `player.js`; behaviour identical (X-3 tests) | G-5, X-3      |
| X-5 ⧗ | Codex  | Exercise generator: sarali, janta, datu, sthayi varisai, alankarams for any raga   | G-5, X-1, X-2 |
| X-6 ⧗ | Codex  | Konnakol engine: syllables per jati and nadai, events on the shared clock          | G-5, X-2      |
| X-7 ⧗ | Codex  | Local repositories (IndexedDB) + `ProgressService` + guest `AuthProvider`          | G-5           |
| C-6 ⧗ | Claude | Rebuild `player.js` as a view over the playback session (no visual change)         | X-4           |
| C-7 ⧗ | Claude | Music Lab module (`modules/music-lab/`): raga + exercise selection, practice view  | X-5, C-6      |
| C-8 ⧗ | Claude | Laya Studio module: tala picker, large hands, konnakol display                     | X-2, X-6, C-3 |
| C-9 ⧗ | Claude | Raga Index module: melakarta chakra browser, popular-first list, detail page       | X-1, C-4      |

### Phase 2C: integration (end of Phase 2)

| ID     | Owner  | Task                                                                        | Dep.      |
| ------ | ------ | --------------------------------------------------------------------------- | --------- |
| C-10 ⧗ | Claude | My Learning (local only): recent practice, streaks, tempo progress          | X-7, C-7  |
| C-11 ⧗ | Claude | Kids Zone shell (playful tone, no accounts, no data collection)             | C-3, C-6  |
| I-1 ⧗  | Both   | Cross-review, regression run, visual QA, owner musical review, PR to `main` | all above |

### Deferred to Phase 3 and later (no work in Phase 2)

Supabase auth, database, RLS and sync; Cloudflare Pages; Guru Studio; Listening Library;
Compositions and Lyrics with real notation (needs clearance); Manodharma; gamaka engine;
pitch detection; janya ragas beyond an owner-validated pilot set; PWA offline; Capacitor.

## 13. Task dependencies (critical path)

```
G-1 decisions ─► G-2 docs ─► G-5 contracts v0.1 ─┬─► X-4 playback ─► C-6 player view ─► C-7 Music Lab ─┐
                                                 ├─► X-5 exercises ───────────────────────► C-7          │
X-1 melakarta ∥ ─────────────────────────────────┼─► C-9 Raga Index                                      ├─► I-1
X-2 talas ∥ ─────────────────────────────────────┼─► X-6 konnakol ─► C-8 Laya Studio ◄── C-3 hand ∥     │
X-3 pin tests ∥ ─► X-4                           └─► X-7 local data ─► C-10 My Learning ─────────────────┘
C-1, C-2, C-4 ∥ (design and IA, after D1/D2)
```

Concurrent from day one (after decisions): C-1, C-2, C-3, C-4, X-1, X-2, X-3, G-3, G-4.
Blocked on contracts: X-4–X-7 and C-6–C-11.

## 14. Recommended Git worktree commands (Windows, run by the owner)

Model: agents branch from `feature/phase-2` and open PRs **into `feature/phase-2`**; the owner
merges those, then opens one PR from `feature/phase-2` into `main` at the end of the phase.

```powershell
cd D:\Projects\vedhIQ-Labs\carnatic-learning\carnatic-learning
git fetch origin

# Claude worktree
git worktree add ..\cl-claude -b feature/claude-phase2-governance origin/feature/phase-2
# Codex worktree
git worktree add ..\cl-codex  -b feature/codex-phase2-engines    origin/feature/phase-2

cd ..\cl-claude; npm ci
cd ..\cl-codex;  npm ci
# Original apps are git-ignored, so new worktrees do not have them. For the regression
# tests that compare against them, copy (do not commit) the folder:
Copy-Item -Recurse ..\carnatic-learning\original-artifacts .\original-artifacts

git worktree list
```

After G-4, run tests with a different port per worktree (for example `$env:PORT=4173` for
Claude, `$env:PORT=4174` for Codex). Until then, **do not run browser tests in both worktrees
at the same time**: Playwright reuses whatever server is on port 4173, so one agent could test
the other agent's code.

Keep the original checkout on `feature/phase-2` as the owner's integration checkout. Remove a
finished worktree with `git worktree remove ..\cl-codex`.

## 15. Risks, blockers and decisions

### Approved by the owner (2026-12-21)

| #   | Decision                                                                                                                                                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D1  | Use the traditional palette: sandalwood ivory, emerald green, kumkum red, antique gold, in light and dark. Contrast tests must pass. Proposed in `DESIGN.md` first (C-1)                                                 |
| D2  | Option A: product name "Sangeetha Sagaram — A VedhIQ Labs Product" in product-facing text only. Repository name, URL (`/carnatic-learning/`) and storage keys (`vedhiq.carnatic.*`) stay unchanged                       |
| D11 | Codex owns the shared musical engines (`assets/js/core/**`); Claude owns presentation and integration. Existing behaviour is preserved by regression tests: X-3 (pinning tests) → X-4 (playback extraction) → C-6 (view) |
| D12 | Separate agent branches and worktrees; `feature/phase-2` is the integration branch. `main` stays protected; neither agent may merge into `main` or deploy. Implemented by G-6 (merge guards)                             |
| D13 | Option A: Phase 2 delivers the design and musical foundations (Music Lab, Laya Studio, Raga Index with 72 melakartas, local My Learning, Kids Zone shell). Authentication moves to Phase 3, after the threat model (G-3) |

Consequences: D5 is settled for Phase 2 (no external services; data stays on the device). D8
applies as "no accounts and no remote data in Phase 2". D10 is covered by D12.

### Original decision list (D3, D4, D6, D7, D9 remain open)

| #   | Decision needed                                                                                                                                                       | Recommendation                                                                                                   |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| D1  | Palette: the repo's approved Studio identity is turmeric/kumkum/indigo; the brief says sandalwood ivory, emerald, kumkum, antique gold                                | Treat as a design change: Claude proposes it in `DESIGN.md` with prototypes (C-1); no code until approved        |
| D2  | Name: "Chandana Royal" does not appear anywhere in the repo. Confirm the product name only, and whether repo name, URL and storage namespace `vedhiq.carnatic.*` stay | Keep repo, URL and storage keys; change product-facing text only                                                 |
| D3  | The architecture diagram was not attached                                                                                                                             | Share the file path; it goes into `docs/architecture/` as a reference                                            |
| D4  | The repository is public but the code is proprietary. GitHub Pages for a private repo needs a paid plan                                                               | Decide before auth/backend code lands; Cloudflare Pages can serve a private repo at £0                           |
| D5  | Hosting split (GitHub Pages + Cloudflare Pages) and Supabase                                                                                                          | No external services in Phase 2; local-first data behind the repository interface                                |
| D6  | A Supabase client is a runtime dependency and needs `connect-src` in the CSP; both break current rules                                                                | Decide in Phase 3: thin `fetch` adapter or vendored client                                                       |
| D7  | Contract format and type checking                                                                                                                                     | JSDoc + JSON Schema; optionally `typescript` as a dev-only dependency for `tsc --checkJs` (free)                 |
| D8  | Children's data (UK GDPR, ICO Children's Code, COPPA)                                                                                                                 | Kids Zone has no accounts and stores nothing remotely in Phase 2                                                 |
| D9  | Musical authority: melakarta naming scheme, janya validation process, who signs off                                                                                   | Owner validates; raga records carry `validation.status`; only `owner-validated` ragas show characteristics       |
| D10 | Both agents act as the same GitHub account, and approvals are 0, so either could merge                                                                                | Local deny rules for `gh pr merge` in both agents; commit trailers identify the agent                            |
| D11 | Ownership of the Phase 1 engines moves to Codex; `player.js` is split                                                                                                 | Approve the transfer and the X-3 → X-4 → C-6 sequence                                                            |
| D12 | Integration-branch model (`feature/phase-2` as integration)                                                                                                           | Approve; optionally add a ruleset requiring CI on `feature/phase-2`                                              |
| D13 | Phase 2 scope                                                                                                                                                         | Music Lab, Laya Studio, Raga Index (72 melakartas), local My Learning and Kids Zone shell; everything else later |

### Risks and blockers

- **Test server collision across worktrees** (fixed port 4173 + server reuse). Blocker until G-4.
- **Local Windows Playwright timeouts**, seen on 2026-12-21. CI is reliable; treat local
  timeouts as environment issues, not passes.
- **`player.js` coupling**: the main conflict point between the two agents. The sequence
  X-3 → X-4 → C-6 removes it.
- **Original-app regression tests skip** in any worktree without `original-artifacts/`.
- **Copyright:** varisai and alankaram patterns are traditional and can be generated by rule
  (original work); book transcriptions (CR-002, CR-005) stay out. Compiled raga lists from one
  website or book may carry UK database rights; build data from the rules and owner review, not
  by copying a list. Recordings and modern notations need clearance.
- **Scale vs raga:** generated melakartas are scales. Raga characteristics (phrases, gamakas,
  jiva and nyasa swaras) appear only after owner validation.
- **Free-tier limits (later):** Supabase free projects pause after inactivity and have a
  database size cap; Cloudflare Pages has build limits. Not a Phase 2 issue.
- **Real-device audio** on iPhone and Android is still unverified.

## 16. Next steps to establish parallel development

Each step stays within £0, pushes nothing to `main` and deploys nothing.

1. **Owner: create the worktrees** (section 14). Branches `feature/claude-phase2-governance`
   and `feature/codex-phase2-engines` from `origin/feature/phase-2`; run `npm ci` in each; copy
   `original-artifacts/` into the Codex worktree only (never commit it).
2. **Claude, in its worktree: G-2 governance PR into `feature/phase-2`.**
   - Commit this plan; move `docs/ARCHITECTURE.md` to
     `docs/architecture/MASTER-ARCHITECTURE.md` and its decision log to `DECISIONS.md`
     (adding D-018 onwards for D1, D2, D11, D12, D13); add `COMPONENT-OWNERSHIP.md`,
     `INTERFACE-CONTRACTS.md` (skeleton), `PRODUCT-ROADMAP.md`, `DEVELOPMENT-BACKLOG.md`,
     `HANDOVER.md`.
   - `AGENTS.md`: common rules for both agents (worktrees, ownership, contracts, integration
     branch, no merging or deploying). `CLAUDE.md`: Claude's responsibilities.
   - Merge guard for Claude: project `.claude/settings.json` denying `gh pr merge`,
     `git push origin main` and the deploy workflow.
   - Opened as a draft PR for owner review; pushing needs the owner's go-ahead.
3. **Codex, in its worktree, at the same time:** G-4 (test port from the environment), G-3
   (threat model), and X-3 (pinning tests for current playback). Codex's own merge guard is
   set in Codex's configuration by the owner, backed by the `AGENTS.md` rule.
4. **Both, after G-2 is merged into `feature/phase-2`:** G-5 contracts v0.1, reviewed by the
   other agent and approved by the owner. Phase 2A tasks (C-1 to C-4, X-1, X-2) can run while
   the contracts are reviewed.
5. **Optional (owner):** a ruleset on `feature/phase-2` requiring the CI check and blocking
   force pushes and deletion (free on public repositories).
