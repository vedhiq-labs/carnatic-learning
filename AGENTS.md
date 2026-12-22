# AGENTS.md: permanent development standards

These standards apply to every contributor, human or AI agent (Claude Code and Codex), working
on **Sangeetha Sagaram — A VedhIQ Labs Product**, the VedhIQ Labs Carnatic Learning platform.
`CLAUDE.md` imports this file and adds Claude Code's role; Codex reads this file directly. When the two disagree, the stricter
rule wins; raise the conflict with the project owner.

## 1. Product

- A free, static Carnatic music learning website hosted on GitHub Pages.
- A central homepage, consistent navigation, reusable components and independent learning modules.
- Must work on desktop, tablet, iPhone and Android, in portrait and landscape.

## 2. Non-negotiables

1. **Preserve existing functionality.** Never change musical notation, swara frequencies,
   sruti calculations, tala and akshara counts, event timings or playback behaviour unless the
   owner explicitly asks. Refactors must be behaviour-identical, proven by regression tests
   written **before** the refactor.
2. **Copyright first.** Do not assume content from books, recordings or websites is free to
   redistribute. Every piece of third-party or source-derived content needs an entry in
   `content-register.json` and `docs/CONTENT-REGISTER.md`. Content that is not `cleared` must
   never be committed, pushed or deployed. Only the owner may mark content `cleared`.
3. **Never push to `main`.** Work on a feature branch, open a pull request, and never merge
   without the owner's approval.
4. **Zero cost.** No paid services or dependencies. Hosting is GitHub Pages only.
5. **No secrets.** Never commit credentials, tokens, API keys or `.env` files. Never put personal
   data in requests to outside services.

## 3. Architecture

- Plain HTML, CSS and JavaScript ES modules. **No build step** for the site and **no React or
  other heavy framework** unless the owner approves a demonstrated technical need.
- **Relative paths only** in public pages (the site is served from `/carnatic-learning/`).
- **Code and content are separate.** Musical content (notation, lyrics, raga data) lives in
  data files, each covered by a content register entry.
- Shared code lives in `assets/` (css, js/core, components). Each module in `modules/<slug>/`
  is independent: removing one module must not break another.
- Modules are registered in `modules.json`; navigation and the homepage are generated from it.
- Browser storage keys are namespaced: `vedhiq.carnatic.<module>.<key>`.
- No third-party network requests at runtime (fonts and libraries are self-hosted).
- Each public page declares a Content-Security-Policy.
- Only files in the allowlist in `scripts/build-site.mjs` are deployed.
- Record significant decisions in `docs/architecture/DECISIONS.md`; the architecture itself is
  in `docs/architecture/MASTER-ARCHITECTURE.md`.

## 4. Design system

- **`DESIGN.md` is the single source of truth for visual design and user experience.** Every
  page, module and component must comply with it. When code and `DESIGN.md` disagree, fix one of
  them in the same pull request; design changes are proposed in `DESIGN.md` first.
- Use the shared tokens (`assets/css/tokens.css`) and components (`assets/css/components.css`,
  `assets/js/components/`). Module CSS uses tokens only: no raw colours, font names, ad hoc
  shadows or `@font-face`.
- Start new modules from `templates/module/index.html`; show every component change in the
  styleguide (`styleguide/index.html`).
- Music is shown with the shared notation, tala, hand, sruti, tempo, swara and player
  components, never restyled per module. Children's modules use `data-tone="playful"`, which
  changes shape, size and motion only, never colours or fonts.
- Design changes must not alter musical behaviour (section 2.1); the regression tests prove it.
- Before a pull request, run `npm run qa:visual` and look at the screenshots at 390, 768, 1024,
  1440 and 1920 px in light and dark.

## 5. Audio and mobile

- Audio uses the Web Audio API and starts only from a user gesture (browser autoplay rules).
- Respect browser audio restrictions. **Do not claim** that iPhone silent-switch, background or
  lock-screen behaviour works unless it was verified on a real device; record what was tested.
- Touch targets are at least 44 × 44 px. No horizontal page overflow. Notation must stay
  readable in portrait and landscape.
- Support older iOS Safari: provide fallbacks for newer CSS such as `light-dark()`.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`.

## 6. Testing

Run `npm run check` before every commit. It runs ESLint, Prettier, Vitest and Playwright.

Tests must cover, as the matching features arrive:

- swara frequencies and sruti calculations;
- tala counts and akshara calculations;
- exercise sequencing, playback event timings and tempo calculations;
- audio start, pause/resume and stop;
- navigation, and storage isolation between modules;
- content policy (no uncleared content committable or deployable);
- design compliance: token contrast, tokens-only CSS, page shell, keyboard access, 44 px targets
  and no overflow (see `DESIGN.md` section 13).

GitHub Actions runs the same checks on every pull request and before every production deploy.

## 7. Git and deployment

- One feature branch per change: `feature/<short-name>`, or `fix/<short-name>` for fixes.
- Descriptive commit messages: an imperative summary line plus a body that explains why.
- Pull requests use `.github/pull_request_template.md`.
- Merging to `main` (with owner approval) deploys automatically to GitHub Pages.
- In Phase 2, agent branches target the integration branch `feature/phase-2`, never `main`
  (section 12).
- Rollback: revert the merge commit through a pull request.

## 8. Dependencies

- Dev-only, pinned to exact versions, and justified. There are no runtime dependencies.
- Current set: ESLint, @eslint/js, globals, Prettier, Vitest, Playwright.
- Run `npm audit` and `npm run licenses` when adding or upgrading a dependency, and update
  `THIRD-PARTY-NOTICES.md` in the same pull request.
- GitHub Actions are pinned to full commit SHAs with a version comment. Workflows use
  least-privilege `permissions` (`contents: read` by default) and `persist-credentials: false`.

## 9. Ownership and licensing

- **Application code is proprietary to VedhIQ Labs** (see `LICENSE`). Never add an MIT,
  Apache, GPL or any other open-source licence to it, and never copy code under a licence
  that would require one. `package.json` stays `"license": "UNLICENSED"`.
- **Musical content ownership is recorded separately**, per item, in the content register
  (`domain: musical-content`). Owning the code does not imply owning the music.
- **Third-party software and fonts** keep their own licences; list them in
  `THIRD-PARTY-NOTICES.md`, and ship required licence files (for example a font's `OFL.txt`)
  next to the asset.
- Use original, public-domain or appropriately licensed content only. Where book-derived
  content is not cleared, keep modules working with original demonstration exercises.

## 10. Documentation

Update the matching documents with every feature:

- `DESIGN.md`: visual and UX standards, tokens and components
- `docs/architecture/`: master architecture, decisions, component ownership, interface
  contracts
- `docs/PRODUCT-ROADMAP.md`, `docs/DEVELOPMENT-BACKLOG.md`, `docs/HANDOVER.md` and
  `docs/handovers/`: plan, task status and handover notes
- `docs/security/THREAT-MODEL.md`: security and privacy risks
- `docs/SETUP.md`: local development
- `docs/DEPLOYMENT.md`: CI, Pages and release process
- `docs/CONTENT-REGISTER.md` and `content-register.json`: content and rights
- `README.md`: overview and links

## 11. Definition of done

- Behaviour preserved, and regression tests pass.
- `npm run check` is green locally and in CI.
- Complies with `DESIGN.md`; `npm run qa:visual` reports no problems and its screenshots were
  reviewed at phone, tablet and desktop sizes, in both themes and orientations.
- Content register updated; no uncleared content in the diff.
- Documentation updated.
- A pull request is open and awaiting owner approval.

## 12. Parallel development (Claude Code and Codex)

Two AI agents work in parallel under the owner's direction (decisions D-020 and D-021 in
`docs/architecture/DECISIONS.md`).

1. **Roles.** Codex is lead core engineering and platform engineer: musical engines,
   services, data schemas, CI/CD and security. Claude Code is lead frontend and integration
   engineer: pages, modules, design system, components and browser tests. The owner decides,
   reviews and merges.
2. **Ownership.** Edit only files you own, as listed in
   `docs/architecture/COMPONENT-OWNERSHIP.md`. When you need a change in the other agent's
   area, open an issue describing it; **the owning agent implements it**. You edit the other
   agent's files only when the owner explicitly authorises it for a named task (for example
   the coordinated `player.js` changes in X-4).
3. **Shared files** change in a dedicated pull request reviewed by the other agent and
   approved by the owner, with these exceptions, allowed inside an implementation pull
   request:
   - your own task rows in `docs/DEVELOPMENT-BACKLOG.md`, your own notes in
     `docs/handovers/`, and their index rows in `docs/HANDOVER.md`;
   - a new or updated `content-register.json` and `docs/CONTENT-REGISTER.md` entry for
     content that the pull request itself adds. Only the owner sets `cleared`, and content
     that is not `cleared` is still never committed (section 2.2);
   - registering the pull request's own module in `modules.json` (Claude Code).
4. **Contracts.** New code meets the other side only through the versioned contracts in
   `assets/js/contracts/` and `docs/architecture/INTERFACE-CONTRACTS.md`, once v0.1 is
   approved (G-5). Engines do not touch the DOM; components do not compute frequencies,
   counts or timings. A breaking contract change needs owner approval before any dependant
   changes.
5. **Transition from Phase 1.** Existing code that predates these rules keeps working
   unchanged until its approved migration task lands. Known cases:
   - `assets/js/core/theme-init.js` uses the DOM (stays until the owner decides on a transfer);
   - `assets/js/components/player.js` runs the playback loop and timing (X-3 → X-4 → C-6);
   - components import engines directly, and there are no contracts yet (G-5).

   New functionality follows the rules in this section from the start. Do not extend a
   transitional pattern to new code.

6. **Worktrees and branches.** Each agent works only in its own Git worktree, on branches
   named `feature/claude-phase2-<task>` or `feature/codex-phase2-<task>`. Do not check out,
   commit to or delete the other agent's branches. Set your own `PORT` before browser tests
   (see `docs/SETUP.md`).
7. **Integration branch.** Pull requests target `feature/phase-2`. Push with an explicit
   branch name (`git push -u origin <your-branch>`); never push to `feature/phase-2` or
   `main` directly.
8. **No merging or deploying.** Neither agent merges any pull request, approves its own work
   on the owner's behalf, runs the deploy workflow, force-pushes, deletes shared branches, or
   changes repository settings, rulesets or secrets. Pushing a branch and opening a pull
   request need the owner's go-ahead for that task.
9. **Status and handover.** When a task finishes, update its row in
   `docs/DEVELOPMENT-BACKLOG.md` and add a note in `docs/handovers/` (see
   `docs/HANDOVER.md`), in the same pull request (exception in rule 3).
10. **Budget.** £0. No paid services, upgrades or external providers (including Supabase,
    Cloudflare and Azure) without the owner's explicit approval. No native mobile work yet.
11. **Identification.** Commit messages carry a trailer naming the agent (for example
    `Co-Authored-By:`), because both agents use the owner's GitHub account.

### How these rules are enforced

Most of the rules above are **procedural**: the agents follow them because this file says
so. Do not describe a rule as enforced unless a guard or GitHub column below shows it and it
was verified. Both agents act through the owner's GitHub identity, so GitHub cannot tell
an agent's action from the owner's.

| Restriction                               | Procedural (this file) | Local guard: Claude Code (`.claude/settings.json`)                           | Local guard: Codex (`merge-guard.rules`, D-027, installed)                                      | GitHub-enforced (read back from the GitHub API, 2026-12-22)                                                   |
| ----------------------------------------- | ---------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| No merging pull requests                  | Both agents            | `gh pr merge` denied in Bash and PowerShell (live-tested)                    | `gh pr merge` forbidden (rule-tested; installed)                                                | **No.** Anyone with the owner's token can merge once CI passes                                                |
| No running the deploy workflow            | Both agents            | `gh workflow run` denied in both tools (live-tested)                         | `gh workflow run/enable/disable` forbidden (rule-tested; installed)                             | Partly: deploy jobs and the `github-pages` environment accept only `main`; a manual run only redeploys `main` |
| No direct pushes to `main`                | Both agents            | Prefix rules for common forms (configured, not tested)                       | Common forms forbidden, other pushes prompt (rule-tested; installed)                            | **Yes:** pull request and passing CI required                                                                 |
| No direct pushes to `feature/phase-2`     | Both agents            | Prefix rules for common forms (configured, not tested)                       | Common forms forbidden, other pushes prompt (rule-tested; installed)                            | **Yes:** pull request and passing CI required (D-026)                                                         |
| No force pushes                           | Both agents            | Prefix rules (configured, not tested)                                        | Flag-first forms forbidden, others prompt (rule-tested; installed)                              | **Yes** on `main` and `feature/phase-2`                                                                       |
| No deleting shared branches               | Both agents            | `git push origin --delete` denied (configured, not tested)                   | Forbidden (rule-tested; installed)                                                              | **Yes** on `main` and `feature/phase-2` (D-026)                                                               |
| No changes to settings, rulesets, secrets | Both agents            | `gh repo edit`, `gh secret`, `gh api` DELETE denied (configured, not tested) | `gh repo edit`, `gh secret`, `gh variable` forbidden; `gh api` prompts (rule-tested; installed) | **No** (the owner's token has admin rights)                                                                   |
| Ownership, contracts, scope, budget       | Both agents            | None                                                                         | None                                                                                            | None; review by the other agent and the owner                                                                 |

"Live-tested" means an agent session tried the command (harmless `--help` forms) and was
blocked. "Rule-tested" means `codex execpolicy check` returned the intended decision for sample
commands. The Codex guard was installed user-wide at `%USERPROFILE%\.codex\rules\` on
2026-12-22, identical to the repository copy. It passed 39 of 39 rule checks, and a fresh Codex
session rejected `gh secret --help` with the rule's justification, which shows the rules load
automatically.

#### Limitations of the local guards

- **Prefix rules cannot cover every command representation.** They see the command's leading
  tokens only. Known gaps in the Codex rules (approval is asked instead of a block, or no rule
  matches): a force flag after the remote or branch, a fully qualified refspec
  (`refs/heads/main`), deletion by `origin :branch`, and `gh run rerun`. Scripts, other
  programs that call `git` or `gh`, and other shells are not covered either. Hardening is
  tracked as G-6c.
- **GitHub connectors have separate permissions.** Codex's GitHub app connector and any MCP
  or plugin tools for Claude Code do not run shell commands, so neither guard applies to them.
  Their access is set in the connector's own settings and token scopes. Do not use a connector
  to merge, approve, deploy or change settings.
- **User-level rules affect other repositories.** The Codex rules live in the owner's user
  configuration, so they apply in every repository Codex opens on this machine. The Claude
  Code guard is project-level (`.claude/settings.json`) and applies only in this repository.
- **Existing sessions may need restarting.** Rules are loaded when a session starts. After
  installing or changing either guard, restart running Claude Code and Codex sessions.
- **Bypass modes switch the guards off**: `--dangerously-bypass-approvals-and-sandbox`,
  ignoring rules files, or a permissive Claude Code permission mode.
- The guards prevent accidents. They are **not** a security boundary.

- Owner approval of every merge- Owner approval of every merge is the control that matters, and it is procedural. After any
  ruleset change, read the effective rules back
  (`gh api repos/vedhiq-labs/carnatic-learning/rules/branches/<branch>`) before updating the
  GitHub column. Both rulesets have no bypass actors; pull requests need 0 approvals, so
  "pull request required" does not mean "owner approved".
