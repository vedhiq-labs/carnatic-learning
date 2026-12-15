# Carnatic Learning Platform

The full, permanent standards are in AGENTS.md (imported below). The summaries in this file
remain in force.

@AGENTS.md

## Development Standards

- Preserve existing functionality.
- Maintain modular architecture.
- Use reusable components.
- Support mobile, tablet and desktop.
- Maintain consistent UI across modules.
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

## Content and Copyright

- Never commit, push or deploy content that is not `cleared` in content-register.json.
- `original-artifacts/` and `private-content/` are local-only and git-ignored. Never force-add them.

## Commands

- `npm run check`: lint, format check, unit tests and browser tests (run before committing)
- `npm run serve`: build `_site/` and serve it at http://127.0.0.1:4173/carnatic-learning/
