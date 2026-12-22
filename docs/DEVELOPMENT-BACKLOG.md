# Development backlog: Phase 2

The live task list for Phase 2, from the approved [Phase 2 plan](PHASE-2-PLAN.md) (section 12).
Each agent updates the status of its own tasks in the pull request that completes them.
Ownership follows [COMPONENT-OWNERSHIP.md](architecture/COMPONENT-OWNERSHIP.md).

Status values: **Not started**, **In progress**, **In review** (pull request open), **Done**
(merged into `feature/phase-2`), **Blocked**.

## Phase 2.0: governance and contracts

| ID   | Owner  | Task                                                                                                                                         | Depends on | Status                                                                                        |
| ---- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------- |
| G-1  | Owner  | Decide D1, D2, D11, D12, D13                                                                                                                 | —          | Done 2026-12-21 (D-018 to D-022)                                                              |
| G-2  | Claude | Restructure docs; ownership, contracts skeleton, roadmap, backlog, handover; agent rules; Claude merge guard                                 | G-1        | In review                                                                                     |
| G-3  | Codex  | Threat model (`docs/security/THREAT-MODEL.md`)                                                                                               | G-1        | Done (PR #3)                                                                                  |
| G-4  | Codex  | Test isolation per worktree: `PORT` from the environment, no server reuse                                                                    | —          | Done (PR #3)                                                                                  |
| G-5  | Both   | Contracts v0.1 in `assets/js/contracts/` and `INTERFACE-CONTRACTS.md`; owner approves                                                        | G-2        | Not started                                                                                   |
| G-6  | Owner  | Worktrees and `feature/phase-2` ruleset (CI required, no force pushes)                                                                       | —          | Done (D-023)                                                                                  |
| G-6a | Owner  | Ruleset on `feature/phase-2`: also require a pull request and block deletion                                                                 | —          | Done 2026-12-22 (D-026), applied by the owner, verified                                       |
| G-6b | Owner  | Codex merge guard: install `.codex/rules/merge-guard.rules` in the user Codex configuration and live-test it                                 | G-2        | Done 2026-12-22 (D-027): installed user-wide by Codex; 39/39 rule checks and a live rejection |
| G-6c | Codex  | Harden `merge-guard.rules`: force flag after the remote, `refs/heads/` refspecs, `origin :branch` deletion, `gh run rerun`; owner reinstalls | G-6b       | Proposed                                                                                      |
| G-7  | Both   | Change-aware local testing (`docs/TESTING-STRATEGY.md`): tiers by changed path, `npm run check:changed`; full CI unchanged                   | G-2        | Proposed                                                                                      |

### Review findings carried forward

From Codex's review of PR #4 (G-2). F-01 to F-04, F-08 and F-09 were resolved in that pull
request.

| ID   | Priority | Finding                                                                                                                                      | Carried to           |
| ---- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| F-05 | Medium   | Times are in seconds but the hand event draft uses `leadMs`; standardise units or document the boundary                                      | G-5                  |
| F-06 | Medium   | Define how consumers handle unknown event kinds and fields, with compatibility tests                                                         | G-5                  |
| F-07 | Medium   | Define playback state transitions and timing for pause, resume and tempo changes; keep X-3 expectations                                      | G-5, X-4             |
| F-10 | Low      | Make clear which tasks can proceed before contracts (Phase 2A) in the handover text                                                          | Next handover update |
| F-11 | Low      | The original-artifact comparison skips without `original-artifacts/`; run it in the Codex worktree before behaviour-sensitive engine changes | X-1, X-2, X-4        |

Known issue (Claude, `tests/e2e`): on the Windows development PC under load, "practice
player › starts from a user gesture…" sometimes fails on Chromium projects (no highlighted count
within 5 s). CI passes. Investigate the test's wait before C-6 changes the player.

G-5 v0.1 acceptance (from the same review): explicit field types, units and ranges; required
and optional fields; playback state transitions and event ordering; error and cancellation
behaviour; contract compatibility tests; synthetic fixtures validated against the contracts;
unknown-field and unknown-event handling; storage failure and migration behaviour.

## Phase 2A: no new contract needed

| ID  | Owner  | Task                                                                                                                                                                | Status       |
| --- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| C-1 | Claude | Sangeetha Sagaram brand: `DESIGN.md` proposal for the traditional palette with contrast results; product name in page text. Tokens change only after owner approval | Not started  |
| C-2 | Claude | Information architecture for the 12 areas: sitemap, navigation shell, "coming soon" states                                                                          | Not started  |
| C-3 | Claude | Large animated tala hand on synthetic events                                                                                                                        | Not started  |
| C-4 | Claude | Page templates for catalogue and detail pages on synthetic fixtures                                                                                                 | Not started  |
| X-1 | Codex  | Melakarta generator: 72 ragas by rule, exhaustive tests                                                                                                             | Not started  |
| X-2 | Codex  | Tala engine: 35 suladi talas, chapu talas, nadai; tests for every akshara count                                                                                     | Not started  |
| X-3 | Codex  | Behaviour-pinning tests for `components/player.js` playback                                                                                                         | Done (PR #3) |

## Phase 2B: needs contracts v0.1 (G-5)

| ID  | Owner  | Task                                                                                                                           | Depends on    | Status      |
| --- | ------ | ------------------------------------------------------------------------------------------------------------------------------ | ------------- | ----------- |
| X-4 | Codex  | Extract `core/playback/` from `player.js`; behaviour identical (minimum `player.js` changes authorised, D-025; Claude reviews) | G-5, X-3      | Not started |
| X-5 | Codex  | Exercise generator: sarali, janta, datu, sthayi varisai, alankarams                                                            | G-5, X-1, X-2 | Not started |
| X-6 | Codex  | Konnakol engine on the shared clock                                                                                            | G-5, X-2      | Not started |
| X-7 | Codex  | Local repositories (IndexedDB), `ProgressService`, guest `AuthProvider`                                                        | G-5           | Not started |
| C-6 | Claude | Rebuild `player.js` as a view over the playback session (no visual change)                                                     | X-4           | Not started |
| C-7 | Claude | Music Lab module                                                                                                               | X-5, C-6      | Not started |
| C-8 | Claude | Laya Studio module                                                                                                             | X-2, X-6, C-3 | Not started |
| C-9 | Claude | Raga Index module                                                                                                              | X-1, C-4      | Not started |

## Phase 2C: integration

| ID   | Owner  | Task                                                                        | Depends on | Status      |
| ---- | ------ | --------------------------------------------------------------------------- | ---------- | ----------- |
| C-10 | Claude | My Learning (local only)                                                    | X-7, C-7   | Not started |
| C-11 | Claude | Kids Zone shell (no accounts, no data collection)                           | C-3, C-6   | Not started |
| I-1  | Both   | Cross-review, regression run, visual QA, owner musical review, PR to `main` | all above  | Not started |

## Critical path

```
G-2 docs ─► G-5 contracts v0.1 ─┬─► X-4 playback ─► C-6 player view ─► C-7 Music Lab ─┐
                                ├─► X-5 exercises ───────────────────► C-7            │
X-1 melakarta ──────────────────┼─► C-9 Raga Index                                    ├─► I-1
X-2 talas ──────────────────────┼─► X-6 konnakol ─► C-8 Laya Studio ◄── C-3 hand      │
X-3 pin tests (done) ─► X-4     └─► X-7 local data ─► C-10 My Learning ───────────────┘
```

Deferred to Phase 3 and later: see [PRODUCT-ROADMAP.md](PRODUCT-ROADMAP.md).
