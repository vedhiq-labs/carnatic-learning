# Content attribution and licensing register

This register records every piece of third-party or source-derived content used by the
platform, where it came from, who holds the rights, and whether it may be published.

The machine-readable source of truth is [`content-register.json`](../content-register.json).
Automated tests enforce it (see [Enforcement](#enforcement)).

> **Not legal advice.** Statuses below record what is known and what the project owner has
> approved. They are not a legal opinion on copyright.

## Policy

1. **Nothing is assumed to be free to redistribute.** Notation transcribed from a published
   book is treated as protected until the owner records otherwise.
2. **Unverified content stays out of the public repository and its Git history.** It lives in
   git-ignored folders (`original-artifacts/`, `private-content/`) until cleared. Because the
   GitHub repository is **public**, a single push would publish it, and removing content from
   Git history afterwards is unreliable (forks, caches, clones).
3. **Only the project owner can mark content `cleared`**, after recording the evidence
   (permission, licence, public-domain reasoning, or an independent transcription).
4. **Code and content are kept apart.** Application code may be published once it no longer
   embeds uncleared notation, lyrics or recordings. Content lives in data files that each have a
   register entry.
5. **Attribution is shown in the product.** Each module displays the source of its content.

## Statuses

| Status           | Meaning                                                  | Public repo / site |
| ---------------- | -------------------------------------------------------- | ------------------ |
| `cleared`        | Owner approved publication, with evidence recorded       | Allowed            |
| `pending-review` | Low risk (e.g. factual or own work) but not yet approved | Not allowed        |
| `unverified`     | Publication rights unknown                               | Not allowed        |
| `excluded`       | Decided not to publish                                   | Not allowed        |

## Inventory (Phase 0, updated 2026-12-15 for the design system)

Ownership is recorded in three separate domains. Owning the application code says nothing
about who owns the music it plays.

### A. Application code (proprietary to VedhIQ Labs)

Governed by [LICENSE](../LICENSE): all rights reserved, no open-source licence.

| ID     | Content                                           | Location                           | Owner       | Licence               | Status           |
| ------ | ------------------------------------------------- | ---------------------------------- | ----------- | --------------------- | ---------------- |
| CR-009 | Platform code and documentation (this repository) | This repository                    | VedhIQ Labs | Proprietary (LICENSE) | `cleared`        |
| CR-001 | Kids Swara Sthala Practice: application code      | `original-artifacts/` (local only) | VedhIQ Labs | Proprietary (LICENSE) | `pending-review` |
| CR-004 | Varnam Practice: application code                 | `original-artifacts/` (local only) | VedhIQ Labs | Proprietary (LICENSE) | `pending-review` |

### B. Musical content

Each item is owned by its own rights holder, independently of the application code.

| ID     | Content                                                           | Source                                      | Rights holder                   | Licence     | Status           |
| ------ | ----------------------------------------------------------------- | ------------------------------------------- | ------------------------------- | ----------- | ---------------- |
| CR-002 | Varisai and alankaram notation (Sarali, Janta, Dhattu, Alankaram) | _Gana Kala Bodhini_, cited as "Pancha Iyer" | Unknown (transcription/edition) | Unknown     | `unverified`     |
| CR-003 | Melakarta raga scale data (12 ragas)                              | Standard theory                             | None expected (factual)         | Facts       | `pending-review` |
| CR-005 | Varnam notation and sahitya (24 varnams)                          | _Ganamrutha Varnamalika_                    | Unknown (see table below)       | Unknown     | `unverified`     |
| CR-006 | Raga data for varnams (26 ragas, gamaka parameters)               | Standard theory + own parameters            | None expected / VedhIQ Labs     | Facts / own | `pending-review` |
| CR-007 | Violin gamaka model reference recording                           | Unidentified recording of _Sami ninne_      | Unknown                         | To confirm  | `unverified`     |
| CR-010 | Demonstration exercise: Mayamalavagowla scale over Adi tala       | Set out by VedhIQ Labs from standard theory | None expected / VedhIQ Labs     | Facts / own | `cleared`        |

### C. Third-party software and fonts

Full list: [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md). Only assets shipped to
visitors are tracked here.

| ID     | Content                              | Source                               | Rights holder                | Licence     | Status           |
| ------ | ------------------------------------ | ------------------------------------ | ---------------------------- | ----------- | ---------------- |
| CR-008 | Baloo 2 typeface                     | Ek Type via Google Fonts             | Ek Type                      | SIL OFL 1.1 | `cleared`        |
| CR-011 | Rozha One typeface (prototype A)     | Indian Type Foundry via Google Fonts | Indian Type Foundry          | SIL OFL 1.1 | `pending-review` |
| CR-012 | Hind typeface (prototype A)          | Indian Type Foundry via Google Fonts | Indian Type Foundry          | SIL OFL 1.1 | `pending-review` |
| CR-013 | IBM Plex Sans typeface (prototype B) | IBM via Google Fonts                 | IBM                          | SIL OFL 1.1 | `pending-review` |
| CR-014 | Atkinson Hyperlegible Next typeface  | Braille Institute via Google Fonts   | Braille Institute of America | SIL OFL 1.1 | `cleared`        |

### Design system content (CR-008, CR-010, CR-014) and prototypes (CR-011 to CR-013)

On 2026-12-15 the owner approved the Interactive Learning Studio design direction and
cleared what it uses:

- **CR-014 Atkinson Hyperlegible Next** and the existing **CR-008 Baloo 2** are self-hosted in
  `assets/fonts/` with each font's `OFL.txt` alongside.
- **CR-010**, the demonstration exercise (`assets/data/demo/mayamalavagowla-scale.json`), is a
  raga scale and tala structure set out by VedhIQ Labs from standard theory, with no notation
  copied from books or recordings.

The prototypes of the two directions not chosen stay local in `design/prototypes/`
(git-ignored), with their fonts CR-011 to CR-013 left `pending-review`. They are never
deployed.

### CR-001 and CR-004: why the original files are excluded

The two original apps are single HTML files. Their code belongs to VedhIQ Labs, but each file
also embeds notation (CR-002, CR-005) and data (CR-003, CR-006). A file can only be committed
when everything in it is cleared, so both files stay excluded. In Phase 1 the code will be
separated from the content and published under CR-009, and the modules will run on original
or cleared demonstration exercises until the book-derived content is cleared.

### CR-002: Varisai and alankaram exercises

The app cites _Gana Kala Bodhini_ by Pancha Iyer, pp. 1–19: Sarali varisai (14), Janta varisai
(9), Dhattu varisai (2) and Saptha tala alankarams (8, including 7a and 7b). These exercises are
part of the traditional teaching repertoire, but the specific printed transcription may be
protected. Record the edition, publisher and year before deciding.

**Ways to clear it:** written permission from the rights holder; evidence that the edition is
out of copyright; or a new transcription made by the project from traditional teaching (not
copied from the book), recorded as such.

### CR-005: Varnams (per item)

Source cited in the app: _Ganamrutha Varnamalika_. Composer credits are as given in the app and
have **not** been verified. "Risk" is a preliminary triage of the **composition** only; the
**printed transcription** is unverified for every item.

| #   | Varnam                              | Raga              | Composer (as credited in app)                                    | Pages | Preliminary risk                                          |
| --- | ----------------------------------- | ----------------- | ---------------------------------------------------------------- | ----- | --------------------------------------------------------- |
| 1   | Sami ninne                          | Sankarabharanam   | Veenai Kuppaiyar                                                 | 1–2   | Transcription unverified                                  |
| 2   | Ninnukori                           | Mohanam           | Ramnad Sreenivasa Iyengar                                        | 3–4   | Transcription unverified                                  |
| 3   | Evvari bodhana                      | Abhogi            | Patnam Subramania Iyer                                           | 5–7   | Transcription unverified                                  |
| 4   | Tharuni ninnu                       | Khamboji          | Violin Ponnuswamy                                                | 7–9   | Transcription unverified                                  |
| 5   | Sarasuda ninne                      | Saveri            | Kotthavasal Venkatrama Iyer                                      | 9–12  | Transcription unverified                                  |
| 6   | Vanajakshiro                        | Kalyani           | Ramnad Sreenivasa Iyengar                                        | 12–14 | Transcription unverified                                  |
| 7   | Intha chalamu                       | Begada            | Veenai Kuppaiyer                                                 | 14–17 | Transcription unverified                                  |
| 8   | Jalajakshi                          | Hamsadhwani       | Manambuchavadi Venkatasubbaiyer                                  | 17–19 | Transcription unverified                                  |
| 9   | Intha modi                          | Saranga           | Tiruvotriyur Thyagaiyer                                          | 20–21 | Transcription unverified                                  |
| 10  | Era napai                           | Thodi             | Patnam Subramania Iyer                                           | 22–24 | Transcription unverified                                  |
| 11  | Ninne kori                          | Vasantha          | Tacchur Singarachari                                             | 24–26 | Transcription unverified                                  |
| 12  | Valachi vacchi                      | Navaragamalika    | Patnam Subramania Iyer                                           | 27–29 | Transcription unverified                                  |
| 13  | Sami ninne                          | Sree              | Karur Devudu Iyer                                                | 29–31 | Transcription unverified                                  |
| 14  | Intha chouka                        | Bilahari          | Veenai Kuppaiyer                                                 | 32–34 | Transcription unverified                                  |
| 15  | Sami ninne                          | Panthuvarali      | Shatkala Narasaiya                                               | 34–37 | Transcription unverified                                  |
| 16  | Sarasija mukhiro                    | Arabhi            | Pallavi Doraisami Iyer                                           | 37–40 | Transcription unverified                                  |
| 17  | Karunimpa idi                       | Sahana            | Tiruvotriyur Thiyagaiyer                                         | 40–42 | Transcription unverified                                  |
| 18  | Chalamela                           | Durbar            | Tiruvotriyur Thiyagaiyer                                         | 44–46 | Transcription unverified                                  |
| 19  | Saraguna                            | Madhyamavathi     | Tiruvotriyur Thiyagaiyer                                         | 47–48 | Transcription unverified                                  |
| 20  | Sami dayajuda                       | Kedaragoula       | Tiruvotriyur Thiyagaiyer                                         | 49–51 | Transcription unverified                                  |
| 21  | Annalin anai                        | Kalyana vasantham | Tune by A. S. Panchapakesa Iyer (Tamil)                          | 51–54 | **High**: 20th-century tune; composition likely protected |
| 22  | Entho prema                         | Surutti           | Pallavi Gopalaiyer                                               | 54–56 | Transcription unverified                                  |
| 23  | Anma gnyana (Navagraha pada varnam) | Suddha dhanyasi   | Sahityam N. S. Chidambaram, tune A. S. Panchapakesa Iyer (Tamil) | 56–59 | **High**: 20th-century lyrics and tune                    |
| 24  | Chalamela (pada varnam)             | Nattaikurinji     | Mulai Veedu Rangaswamy Nattuvanar                                | 60–63 | Composer dates to verify                                  |

Composer life dates have deliberately not been filled in from memory; they must be checked
against a reliable source before any item is cleared.

### CR-007: Violin gamaka reference

The Varnam app's notes say the violin gamakas were "shaped on a professional violin rendering
of Sami ninne". Only numeric pitch-curve parameters are in the code. Identify the recording and
confirm with the owner before the public site mentions it. Audio recordings must never be
committed without a licence.

## Enforcement

`tests/unit/content-policy.test.js` runs locally and in GitHub Actions and fails when:

- an entry is malformed, or its ID is missing from this document;
- an entry that is not `cleared` has `publicRepoAllowed: true`;
- any file listed under a non-public entry is tracked by Git;
- `.gitignore` stops excluding `original-artifacts/` or `private-content/`;
- any file in the deployable site (`_site/`) is not covered by a `cleared` entry.

## Changing a status

1. Add the evidence (permission letter reference, licence URL, edition details, or a note that
   the transcription is the project's own) to the entry's `notes`.
2. The owner changes `status` to `cleared` and `publicRepoAllowed` to `true` in a pull request.
3. Only after that PR is merged may the content's files be committed and listed in `paths`.
