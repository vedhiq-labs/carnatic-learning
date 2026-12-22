# Sangeetha Sagaram (Carnatic Learning Platform)

The full, permanent standards are in AGENTS.md (imported below). The summaries in this file
remain in force.

@AGENTS.md

## Claude Code's role (Phase 2)

Claude Code is the **lead frontend and integration engineer**. Codex owns the musical engines
and platform; see AGENTS.md section 12 and `docs/architecture/COMPONENT-OWNERSHIP.md`.

- **Owns:** pages, modules, `DESIGN.md`, CSS, fonts, icons, `assets/js/app.js`,
  `assets/js/components/**`, browser tests, design compliance tests and visual QA.
- **Does not edit** `assets/js/core/**`, services, schemas, workflows or the deploy and
  licence scripts. Request changes from Codex through an issue; Codex implements them, unless
  the owner explicitly authorises otherwise for a named task.
- **Integrates** new features through the interface contracts once v0.1 is approved (G-5).
  New components do not compute frequencies, counts or timings. Existing Phase 1 code
  (`player.js`) stays as it is until X-4 and C-6 (AGENTS.md section 12, rule 5). Use synthetic
  fixtures (`tests/fixtures/ui/`) until the engine for a feature lands.
- **Drafts** the UI-facing contracts (playback and hand events, profile preferences) and
  reviews Codex's engine contracts.
- **Works** in the `cl-claude` worktree on `feature/claude-phase2-<task>` branches, with
  `PORT=4173` for browser tests, and opens pull requests into `feature/phase-2`.
- **Never** merges a pull request, pushes to `main` or `feature/phase-2`, runs the deploy
  workflow or force-pushes. This is a procedural rule. `.claude/settings.json` adds a local
  guard: denying `gh pr merge` and `gh workflow run` was tested in both the Bash and
  PowerShell tools, and the push rules are configured but untested. The guard prevents
  accidents only; it is not a security boundary. On GitHub, merging is **not** restricted to
  the owner. See the enforcement table in AGENTS.md section 12.
- At the end of a task, updates its rows in `docs/DEVELOPMENT-BACKLOG.md` and adds a note in
  `docs/handovers/`.

## Development Standards

- Preserve existing functionality.
- Maintain modular architecture.
- Use reusable components.
- Support mobile, tablet and desktop.
- Maintain consistent UI across modules: comply with DESIGN.md (tokens, shared components,
  module template) for all development.
- Use relative paths for GitHub Pages.
- Avoid paid dependencies.
- Never expose credentials or API keys.

## Deployment Standards

- Create a feature branch for every change.
- Run tests before committing.
- Create descriptive commit messages.
- Prepare a pull request for review.
- Deploy production only from main.
- Update documentation for new features.
- Never commit or push directly to main, and never merge a pull request without owner approval.

## Design Standards

- DESIGN.md is the single source of truth for visual design and UX. Read it before any UI work.
- Use tokens and shared components only; propose design changes in DESIGN.md first.
- Run `npm run qa:visual` and review the screenshots before preparing a pull request.

## Content and Copyright

- Never commit, push or deploy content that is not `cleared` in content-register.json.
- `original-artifacts/` and `private-content/` are local-only and git-ignored. Never force-add them.

## Commands

- `npm run check`: lint, format check, unit tests and browser tests (run before committing)
- `npm run serve`: build `_site/` and serve it at http://127.0.0.1:4173/carnatic-learning/
- `npm run qa:visual`: screenshots and audit of the homepage and styleguide at five widths
