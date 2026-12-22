# Interface contracts

Status: **skeleton (v0.0).** No contract is in force yet. Contracts v0.1 are drafted in task
G-5, after this document is merged. Codex drafts the engine contracts, Claude Code drafts the
UI-facing ones, each agent reviews the other's, and the owner approves them.

## Rules

- Contracts live in `assets/js/contracts/` as JSDoc `@typedef` modules. They contain no
  runtime code beyond small validators. Data files are described by JSON Schema in `schemas/`
  and checked by unit tests. There is no TypeScript build (decision D-001); type checking is
  open decision D7.
- Each contract module exports `CONTRACT_VERSION` (semver).
  - **Patch:** wording or documentation only.
  - **Minor:** a new optional field or event kind. Consumers must ignore unknown fields.
  - **Major:** removing or changing a field. It needs a contract pull request approved by the
    owner before any dependant changes.
- Contracts never change musical values. Frequencies, counts and timings stay as pinned by the
  regression tests (AGENTS.md section 2.1).
- All times are seconds on the shared audio clock (`AudioContext.currentTime`). One event
  timeline drives sound, notation, hand and syllables.

## Contracts planned for v0.1

Draft shapes from the [Phase 2 plan](../PHASE-2-PLAN.md), section 11. They are not final.

| Contract              | Draft shape                                                                                                      | Producer → consumer | Drafted by                       |
| --------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------- | -------------------------------- |
| Swara                 | `{ id, letter, sthana, semitone 0–11, octave -1\|0\|1 }`; 16 names on 12 positions                               | Codex → Claude      | Codex                            |
| Raga                  | `{ id, names, kind, mela?, parentMela?, arohana[], avarohana[], vakra, characteristics?, validation, register }` | Codex → Claude      | Codex                            |
| Sruti                 | `{ kattai, fineCents, saHz }`; formula unchanged                                                                 | Codex → Claude      | Codex                            |
| Tala                  | `{ id, name, family, jati?, angas[], aksharas, nadai }`                                                          | Codex → Claude      | Codex                            |
| Musical event         | `{ t, dur, kind, count?, swara?, cursor?, speed }`                                                               | Codex → Claude      | Codex                            |
| Exercise generation   | `generate({ family, index, raga, tala }) → Exercise`                                                             | Codex → Claude      | Codex                            |
| Notation              | `Exercise { id, title, raga, tala, base, lines[], source }`; today's text format stays parseable                 | Codex ↔ Claude      | Both                             |
| Playback              | `createSession(options) → { start, pause, resume, stop, setTempo, setSounds, on, state, now }`                   | Codex → Claude      | Claude (events), Codex (session) |
| Hand animation events | `count` events plus `{ action, next, leadMs }` so the hand can anticipate                                        | Codex → Claude      | Claude                           |
| User profile          | `{ id, displayName, role, ageBand?, prefs{ sruti, tempo, theme, tone } }`; minimal personal data                 | Codex ↔ Claude      | Claude (prefs)                   |
| Learning progress     | `ProgressService { record, get, summary }`; `Attempt { itemId, itemType, tempo, speed, duration, at }`           | Codex → Claude      | Codex                            |
| Data repository       | `Repository<T> { get, list, put, remove }`; IndexedDB first                                                      | Codex → Claude      | Codex                            |
| Platform adapter      | `{ audioUnlock, wakeLock, storage, online, share, haptics, install }`; web now, Capacitor later                  | Codex → Claude      | Codex                            |
| Authentication        | `AuthProvider { session, signIn, signOut, onChange }`; guest adapter only in Phase 2                             | Codex → Claude      | Codex                            |

The authentication contract is limited to a guest adapter in Phase 2 (decision D-022). Real
providers wait for Phase 3 and the [threat model](../security/THREAT-MODEL.md).

## Change log

| Version | Date       | Change                 |
| ------- | ---------- | ---------------------- |
| 0.0     | 2026-12-22 | Skeleton created (G-2) |
