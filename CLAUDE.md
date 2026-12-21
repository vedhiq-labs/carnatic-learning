# Carnatic Learning Platform

The full, permanent standards are in AGENTS.md (imported below). The summaries in this file
remain in force.

@AGENTS.md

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
