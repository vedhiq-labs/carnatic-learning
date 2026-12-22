# Handover

The current state of Phase 2, for the owner and for either agent starting a new session. Read
this, then [DEVELOPMENT-BACKLOG.md](DEVELOPMENT-BACKLOG.md), before starting work.

## Current state (2026-12-22)

- **Production:** https://vedhiq-labs.github.io/carnatic-learning/, deployed from `main` at
  `079a1bd` (Phase 1). Nothing from Phase 2 is in production.
- **Integration branch:** `feature/phase-2`, protected by a ruleset (CI required, no force
  pushes). PR #3 from Codex (G-3, G-4, X-3) is merged into it.
- **Merge guards:** Claude Code (`.claude/settings.json`, project-level) and Codex
  (`merge-guard.rules`, user-level, installed 2026-12-22) are both active. They prevent
  accidents but are not a security boundary; see the enforcement table in AGENTS.md section 12.
- **Open work:** G-2 (this governance change, Claude). Next: G-5 contracts v0.1. Phase 2A tasks
  that need no contract (C-1 to C-4, X-1, X-2) can run alongside it. Proposed: G-6c (guard
  hardening) and G-7 (change-aware local testing).

## Worktrees

| Role        | Directory                                                     | Branch                          | Test port |
| ----------- | ------------------------------------------------------------- | ------------------------------- | --------- |
| Owner       | `D:\Projects\vedhIQ-Labs\carnatic-learning\carnatic-learning` | `feature/phase-2` (integration) | —         |
| Claude Code | `D:\Projects\vedhIQ-Labs\carnatic-learning\cl-claude`         | `feature/claude-phase2-*`       | 4173      |
| Codex       | `D:\Projects\vedhIQ-Labs\carnatic-learning\cl-codex`          | `feature/codex-phase2-*`        | 4174      |

Set the port in each PowerShell session before running browser tests (see
[SETUP.md](SETUP.md#concurrent-worktrees)). `original-artifacts/` is git-ignored and exists
only where it was copied; tests that compare against the original apps skip without it.

## Handover notes

Each agent adds a note in `docs/handovers/` when it finishes a task or a session, named after
the task IDs (for example `G-4-G-3-X-3.md`). A note records what was done, how it was
verified, what remains and what the other agent needs to know. Update the backlog status in
the same pull request; this is allowed in an implementation pull request (AGENTS.md section 12,
rule 3).

| Note                                       | Agent  | Date       | Tasks         |
| ------------------------------------------ | ------ | ---------- | ------------- |
| [G-4-G-3-X-3.md](handovers/G-4-G-3-X-3.md) | Codex  | 2026-12-22 | G-4, G-3, X-3 |
| [G-2.md](handovers/G-2.md)                 | Claude | 2026-12-22 | G-2           |
