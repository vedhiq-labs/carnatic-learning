## Summary

<!-- What changed and why. -->

## Checklist

- [ ] Branch is a feature branch. In Phase 2, agent pull requests target `feature/phase-2`;
      only the owner opens the end-of-phase pull request into `main`
- [ ] `npm run check` passes locally (lint, format, unit and browser tests)
- [ ] Existing functionality preserved (notation, audio frequencies, tala counts, timings, playback)
- [ ] Tested on mobile, tablet and desktop sizes (and on a real device if audio behaviour changed)
- [ ] Relative paths only; no new runtime dependencies or external requests
- [ ] New or changed content is listed in `content-register.json` and `docs/CONTENT-REGISTER.md`
- [ ] No uncleared content (notation, lyrics, recordings) is included
- [ ] Documentation updated for new features
- [ ] No credentials, tokens or personal data

## Owner approval

Merging into `main` deploys to production. Do not merge any pull request, into `main` or
`feature/phase-2`, without the project owner's approval.
