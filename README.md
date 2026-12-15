# Carnatic Learning · VedhIQ Labs

A free, interactive Carnatic music learning website: tala with hand actions, swaras that light
up as they sound, and a drone tuned to your sruti. It works on desktop, tablet, iPhone and
Android, and is hosted on GitHub Pages.

**Status:** Phase 0 foundation and the design system are in place: a homepage practice player
for Adi tala with a demonstration exercise. Practice modules are being prepared.

## Quick start

```bash
npm ci
npx playwright install chromium webkit
npm run serve   # http://127.0.0.1:4173/carnatic-learning/
npm run check   # lint, format, unit and browser tests
```

## Documentation

- [Design system](DESIGN.md) (living styleguide at `styleguide/`)
- [Architecture](docs/ARCHITECTURE.md)
- [Local setup](docs/SETUP.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Content attribution and licensing register](docs/CONTENT-REGISTER.md)
- [Development standards](AGENTS.md)

## Ownership and licensing

- **Application code:** proprietary to VedhIQ Labs, all rights reserved. See [LICENSE](LICENSE).
  The repository is publicly visible, but no licence to use the code is granted.
- **Musical content:** owned per item by its rights holders, and published only after its
  publication rights are verified and recorded in the [content register](docs/CONTENT-REGISTER.md).
- **Third-party software and fonts:** see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

## Contributing

Work on a feature branch, follow [DESIGN.md](DESIGN.md), run `npm run check` and
`npm run qa:visual`, and open a pull request. Changes to `main` are
merged only with the project owner's approval and deploy automatically to GitHub Pages.
