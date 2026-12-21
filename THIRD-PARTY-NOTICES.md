# Third-party notices

The VedhIQ Labs application code is proprietary (see [LICENSE](LICENSE)). This file lists the
third-party software, fonts and services the project uses, and their licences.

Musical content is tracked separately in the
[content attribution and licensing register](docs/CONTENT-REGISTER.md).

## Shipped to website visitors

Files in this section are deployed to GitHub Pages and must keep their licence notices.

| Font                       | Author                       | Files                                       | Licence     | Register |
| -------------------------- | ---------------------------- | ------------------------------------------- | ----------- | -------- |
| Baloo 2                    | Ek Type                      | `assets/fonts/baloo2/` (+ `OFL.txt`)        | SIL OFL 1.1 | CR-008   |
| Atkinson Hyperlegible Next | Braille Institute of America | `assets/fonts/atkinson-next/` (+ `OFL.txt`) | SIL OFL 1.1 | CR-014   |

Both are Latin-subset woff2 files downloaded from Google Fonts and served from this site; the
browser makes no request to Google. The icons in `assets/icons/icons.svg` are original
VedhIQ Labs artwork.

## Design prototypes (local review only, not deployed)

`design/prototypes/fonts/` (git-ignored) holds the fonts of the three design directions
reviewed on 2026-12-15, each with its licence text. They are not in the build allowlist.

| Font                       | Author                       | Licence     | Register |
| -------------------------- | ---------------------------- | ----------- | -------- |
| Rozha One                  | Indian Type Foundry          | SIL OFL 1.1 | CR-011   |
| Hind                       | Indian Type Foundry          | SIL OFL 1.1 | CR-012   |
| IBM Plex Sans              | IBM                          | SIL OFL 1.1 | CR-013   |
| Baloo 2                    | Ek Type                      | SIL OFL 1.1 | CR-008   |
| Atkinson Hyperlegible Next | Braille Institute of America | SIL OFL 1.1 | CR-014   |

## Development tools only (not distributed)

These packages are used to lint, format and test the code. They are installed by
`npm ci`, are never copied into `_site/`, and are not shipped to visitors.

| Package          | Version | Licence    |
| ---------------- | ------- | ---------- |
| eslint           | 10.17.0 | MIT        |
| @eslint/js       | 10.0.1  | MIT        |
| globals          | 17.15.0 | MIT        |
| prettier         | 3.10.3  | MIT        |
| vitest           | 5.1.2   | MIT        |
| @playwright/test | 1.66.0  | Apache-2.0 |

Transitive development dependencies (118 packages in `package-lock.json`, 2026-12-15): MIT
(100), Apache-2.0 (17), MPL-2.0 (12, the `lightningcss` family, pulled in by Vitest), ISC (5),
BSD-2-Clause (5), BSD-3-Clause (2), BlueOak-1.0.0 (2). MPL-2.0 is a file-level copyleft
licence; it has no effect on this project because those files are neither modified nor
distributed. No GPL or AGPL packages are present.

Playwright downloads browser builds (Chromium, WebKit) for local testing only; they are not
part of the repository.

## Build and hosting services

| Service                                                                                                                   | Use                                     |
| ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| GitHub Pages                                                                                                              | Hosting                                 |
| GitHub Actions: actions/checkout, setup-node, upload-artifact, configure-pages, upload-pages-artifact, deploy-pages (MIT) | CI and deployment, pinned by commit SHA |

## Updating this file

When adding or upgrading a dependency, font or asset, update this file in the same pull
request, and run the licence summary described in [docs/SETUP.md](docs/SETUP.md#licence-check).
