# Carnatic Learning threat model

G-3, Phase 2. Review when adding a data source, permission, origin, service worker,
identity provider or new audience. Future controls below are design requirements.
No account service, remote progress store or child identity is enabled by this document.

## Current boundaries and assets

1. Contributors and dependencies enter through Git and npm. Workflows build a public
   artifact from reviewed source. A modified workflow can bypass application controls.
2. GitHub Pages serves HTML, modules, fonts and exercise JSON over HTTPS. Anyone can
   download every published byte. Protect musical integrity, rights and availability.
3. Browser modules render content and schedule Web Audio after user interaction.
   Preferences stay in browser storage. A shared browser profile or another script on
   the same origin can read or change them. The project path and key prefix provide
   organization only. Hosting still exposes request metadata to the host.

## Static site risks and verification

- **High — unauthorized publication.** A mistaken glob or malicious change could ship
  originals, credentials or uncleared music. Keep originals outside public roots.
  Review the build allowlist and actual artifact, including nested assets. Run build,
  content-policy and licensing tests. Owner clearance is required independently of CI.
  Removing a file cannot recall downloaded copies.
- **High — compromised release.** A stolen maintainer token, dependency or action could
  replace lessons or inject code. Review workflow and lockfile diffs, keep actions SHA
  pinned, use minimal job permissions and avoid exposing deployment credentials to PRs.
  Check required reviews and branch protections in GitHub before release. Local tests
  cannot verify repository settings or prevent misuse of an authorized token.
- **High — script injection.** Treat JSON, URL values and restored settings as untrusted.
  Use text nodes or context-specific escaping. Review markup sinks including notation,
  hand and tala rendering. Test hostile labels as literal text. Verify each page's CSP,
  same-origin connections and absence of third-party requests. CSP cannot defend
  against a replaced same-origin module.
- **Medium — shared-device disclosure or tampering.** Store only non-sensitive preferences.
  Test blocked storage, malformed JSON and valid JSON with invalid ranges or types.
  Validate restored values before scheduling. Namespaced storage tests alone do not
  establish value validation. See [OWASP browser storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html#local-storage).
- **Medium — loss of control or availability.** Large exercises or corrupted timing
  values can stall scheduling. Review data sizes, positive tempo and finite durations.
  Test audio rejection, repeated starts, stop and timer cleanup. Verify real devices
  separately. Pages outages remain a hosting dependency.

## Phase 2 local progress and children

Keep guest attempts on device by default. Before recording practice history, explain
what remains visible on shared devices, define retention, provide a clear-data action
and test deletion across preferences and IndexedDB. Avoid real names, exact dates of
birth, contact details, location, recordings and stable tracking identifiers. Keep
children's practice private with no public profiles, chat, advertising or analytics.
Never silently upload guest history on sign-in. Require explicit selection and check
the destination account, especially after account switching.

## Future authentication and row-level security

Before changing CSP or enabling sync, obtain owner approval for the provider, data
inventory, retention and deletion process. Review child privacy obligations for the
intended regions and ages, guardian verification and withdrawal with qualified advice.
Keep child sync disabled until these decisions and abuse tests pass.

- Browser to identity provider to API to database adds three trust boundaries. Allow
  only required origins and exact callback URLs. Use the provider's supported PKCE
  flow, validate session identity server-side and reject expired or revoked access.
  Keep tokens out of logs and URLs used for navigation. Clear cached account data on
  logout. Test recovery, replay, sign-out and account switching on shared devices.
- Enable [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
  on every exposed table before granting access. Start with no anonymous access.
  Bind ownership to verified identity. Check existing rows with USING and proposed
  rows with WITH CHECK. Prevent ownership changes and client edits to roles or grants.
  Review views, privileged functions and file policies for bypasses. Never ship a
  service-role key. Treat browser publishable keys as public.
- Learners may access their own permitted rows. Guardians need a verified, scoped,
  revocable relationship. Teachers have no access by default. Prevent self-linking,
  child enumeration and reuse of invitations. Audit grant changes without logging
  lesson history or credentials. Withdrawal must block future access and trigger
  the agreed deletion process, including exports and backup expiry.
- Run direct API tests with anonymous, learner A, learner B, guardian and teacher
  sessions. Verify allowed operations and deny cross-account reads, inserts, updates,
  deletes, bulk exports and forged owner IDs. Repeat after revocation with a prior
  session. Verify denied writes leave rows unchanged. Include new migrations in CI.

## Incident handling

The owner pauses affected publication or sync, revokes compromised credentials and
preserves minimal redacted evidence. Identify exposed artifacts, affected users and
time range. Assess notification duties promptly for personal data. Restore reviewed
source through a revert PR, repeat checks and inspect the served artifact before
resuming. Record the cause and add a regression test.
