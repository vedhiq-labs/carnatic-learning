# DESIGN.md: the Carnatic Learning design system

This file is the **single source of truth** for visual design and user experience on the
VedhIQ Labs Carnatic Learning platform. Every page and every module must follow it.
`CLAUDE.md` and `AGENTS.md` require compliance, and automated tests enforce the measurable
parts (section 13).

- Tokens: [`assets/css/tokens.css`](assets/css/tokens.css)
- Components: [`assets/css/components.css`](assets/css/components.css) and
  [`assets/js/components/`](assets/js/components/)
- Layout and shell: [`assets/css/layout.css`](assets/css/layout.css)
- Live catalogue: [`styleguide/index.html`](styleguide/index.html) (served at
  `/carnatic-learning/styleguide/`)
- New module starting point: [`templates/module/index.html`](templates/module/index.html)

When this file and the code disagree, fix one of them in the same pull request. A design
change starts here.

## 1. Direction

The approved direction (2026-12-15) is **Interactive Learning Studio**, with the
**Modern Music Academy** syllabus table for course pages.

- **The practice tool is the product.** The homepage opens on the player: choose who is
  practising, press Start. Everything else supports practice.
- **Turmeric, kumkum, indigo.** A turmeric band holds the tala and the hand. Kumkum red means
  "now": the count being kept, the swara being sung, the Start button. Indigo carries the text.
- **Readable first.** Notation, counts and controls are large, high-contrast and the same in
  every module.
- **Calm by default, playful for children.** One brand, two tones (section 8).

## 2. Principles

1. **One primary action per area.** On a practice screen it is Start, and it is the largest
   control.
2. **Structure is information.** Numbers only for real sequences, cards only to group a tool
   or module, dividers only between different things.
3. **Colour never carries meaning alone.** The current count is also enlarged, toggles also
   show a check mark, selected options also change shape or weight.
4. **Motion answers the learner.** Beats pop in time, dialogs slide in when opened. Nothing
   moves on its own, and reduced motion removes all of it.
5. **No decoration for its own sake.** No gradients, no stock illustration, no emoji, no
   shadows except on things that float (dialogs).
6. **Plain language.** Sentence case. Buttons say what happens ("Start", "Change sruti").
   Musical terms are used correctly and explained once where a beginner meets them.

## 3. Colour

Raw colour values live only in `tokens.css`. Everything else uses the tokens below. Light
is the default; dark applies with `<html data-theme="dark">` (set before first paint by
`assets/js/core/theme-init.js` from the saved choice or the system setting) and, without
JavaScript, from `prefers-color-scheme`.

| Token                    | Light      | Dark           | Use                                                        |
| ------------------------ | ---------- | -------------- | ---------------------------------------------------------- |
| `--color-bg`             | `#ffffff`  | `#17123a`      | Page background                                            |
| `--color-surface`        | `#f6f4fd`  | `#201a4c`      | Panels, cards, the player body                             |
| `--color-surface-raised` | `#ffffff`  | `#261f58`      | Controls on a surface, dialogs                             |
| `--color-ink`            | `#1e1a4d`  | `#f4f1ff`      | Text and icons                                             |
| `--color-muted`          | `#5b5880`  | `#bab5df`      | Secondary text, labels                                     |
| `--color-line`           | `#e6e2f3`  | `#2f2866`      | Dividers (decorative)                                      |
| `--color-line-strong`    | `#c9c3e3`  | `#4a4290`      | Chip borders, hover outlines (decorative)                  |
| `--color-control`        | `#7e78ab`  | `#7d74c4`      | Boundaries of controls and slider tracks (3:1 minimum)     |
| `--color-band`           | `#ffc21a`  | `#3a2a08`      | Turmeric practice band                                     |
| `--color-band-ink`       | `#2a1c00`  | `#ffe9b0`      | Text on the band                                           |
| `--color-band-muted`     | `#5c4300`  | `#e6cf93`      | Secondary text on the band                                 |
| `--color-accent`         | `#d7263d`  | `#ff5a6e`      | Kumkum: Start, the current count and swara, slider thumbs  |
| `--color-accent-hover`   | `#b81d32`  | `#ff7a8b`      | Hover on accent buttons                                    |
| `--color-on-accent`      | `#ffffff`  | `#17123a`      | Text on accent (dark mode uses indigo: white would be 3:1) |
| `--color-accent-text`    | `#c01f35`  | `#ff8393`      | Accent used as text or icon on the background              |
| `--color-highlight`      | `#fff3c4`  | `#2a2163`      | The notation line being played                             |
| `--color-selected`       | `#1e1a4d`  | `#f4f1ff`      | Selected option (segmented, profile, toggles, current nav) |
| `--color-on-selected`    | `#ffffff`  | `#17123a`      | Text on selected                                           |
| `--color-success`        | `#1d7a4a`  | `#5fd39b`      | "Ready" status                                             |
| `--color-focus`          | `#1e1a4d`  | `#ffe9b0`      | Focus ring (3 px, 2 px offset)                             |
| `--color-overlay`        | indigo 45% | near-black 70% | Dialog backdrop                                            |
| `--color-brand-tile`     | `#ffc21a`  | `#ffc21a`      | Brand mark tile and step numbers (same in both themes)     |
| `--color-brand-dot`      | `#d7263d`  | `#d7263d`      | Brand mark dot                                             |
| `--color-hand-fill`      | `#ffffff`  | `#17123a`      | Hand drawing: skin                                         |
| `--color-hand-wave`      | `#ffd9b8`  | `#5a4630`      | Hand drawing: palm up (wave)                               |
| `--color-hand-ink`       | `#2a1c00`  | `#ffe9b0`      | Hand drawing: outline                                      |
| `--color-hand-on`        | `#d7263d`  | `#ff5a6e`      | Hand drawing: the moving part                              |

Rules:

- Text pairs meet WCAG 2.2 AA (4.5:1; 3:1 for large text). Control boundaries and focus
  rings meet 3:1. `tests/unit/design-tokens.test.js` computes every pair in both themes.
- Kumkum is for "now" and the main action. Do not use it for decoration or errors.
- Turmeric is for the practice band and step numbers, not for large page backgrounds.

## 4. Typography

| Token             | Value                                   | Use                                   |
| ----------------- | --------------------------------------- | ------------------------------------- |
| `--font-display`  | Baloo 2 (400 to 800)                    | Headings, buttons, labels on controls |
| `--font-text`     | Atkinson Hyperlegible Next (400 to 700) | Reading text                          |
| `--font-notation` | Baloo 2                                 | Swaras                                |

Both are self-hosted under the SIL Open Font License (`assets/fonts/*/OFL.txt`, content
register CR-008 and CR-014). They are Latin subsets: before adding Tamil, Telugu, Kannada or
Devanagari text, add and register the matching subsets.

| Token        | Size                | Use                            |
| ------------ | ------------------- | ------------------------------ |
| `--text-3xl` | 32 to 48 px (fluid) | Page title (h1), weight 800    |
| `--text-2xl` | 28 to 36 px (fluid) | Hand action, large headings    |
| `--text-xl`  | 26 px               | Section headings (h2), Start   |
| `--text-l`   | 20 px               | Lead text, h3, card titles     |
| `--text-m`   | 17 px (18 playful)  | Body                           |
| `--text-s`   | 15 px               | Labels, secondary text         |
| `--text-xs`  | 13 px               | Captions, legends (never body) |

Line height 1.55 for body, 1.1 for headings; reading width at most `--measure` (68ch).
Sentence case everywhere. No all-caps labels, no letter-spaced eyebrows.

## 5. Space, shape, layout and breakpoints

- **Spacing:** `--space-1` to `--space-9` = 4, 8, 12, 16, 24, 32, 48, 64, 96 px. Use the
  scale; do not invent values.
- **Radius:** `--radius-s` 8, `--radius-m` 12 (controls), `--radius-l` 20 (panels, cards,
  dialogs), `--radius-pill` for choices and Start. Not everything is rounded the same:
  the radius follows the size of the element.
- **Borders:** `--border-thin` 1 px for dividers, `--border-thick` 2 px for controls.
- **Shadows:** `--shadow-overlay` for dialogs only. Panels are separated by colour, not
  shadow.
- **Content width:** `--content-max` 1240 px; side gutter `--gutter` (16 to 48 px).
- **Touch targets:** `--target-min` 44 × 44 px for every control.

Breakpoints (viewport):

| Range          | Shell                                                            |
| -------------- | ---------------------------------------------------------------- |
| < 600 px       | Phone: top brand bar, bottom tab bar with a central Start button |
| 600 to 1023 px | Tablet: as phone, with wider content                             |
| ≥ 1024 px      | Desktop: left rail (navigation and theme), content up to 1240 px |

Components adapt to **their container** with container queries (player, notation,
syllabus), so they work in any column. No horizontal page scrolling at any width from
320 px, in portrait or landscape.

## 6. Components

All components are styled in `components.css` and, where they need behaviour, started by
`assets/js/app.js` from data attributes. Every example is live in the styleguide.

| Component        | Markup                                                                   | Notes                                                  |
| ---------------- | ------------------------------------------------------------------------ | ------------------------------------------------------ |
| Buttons          | `.btn` + `.btn-primary` / `.btn-secondary` / `.btn-ghost`, `.btn-large`  | One primary per area                                   |
| Icon button      | `.icon-btn` with `aria-label`                                            | 44 × 44                                                |
| Start/stop       | `.btn-start` with `[data-start]`, `aria-pressed`, play and stop icons    | Label changes Start/Stop                               |
| Navigation       | `.rail` + `.nav-list` / `.nav-link[aria-current=page]`; `.tabbar`        | Same shell on every page                               |
| Card             | `.card` (or `a.card` for a whole-card link), `.card-title`, `.card-text` | Groups a tool or module only                           |
| Chip             | `.chip`, `.chip-success`                                                 | Status, not navigation                                 |
| Tabs             | `.tablist[role=tablist]` > `.tab[role=tab]`, `.tabpanel`                 | Arrow keys, Home, End (`components/tabs.js`)           |
| Dropdown         | native `<select class="select">` with a `<label>`                        | Never a custom listbox                                 |
| Slider           | `<input type="range" class="slider">` with a label and visible value     | 44 px tall hit area                                    |
| Segmented choice | `<fieldset class="segmented">` with radios                               | Speed, mode                                            |
| Checkbox         | `.check`                                                                 |                                                        |
| Toggle           | `<button class="toggle" aria-pressed>` with `.toggle-check` icon         | Sound switches                                         |
| Dialog           | native `<dialog class="dialog">`, opened by `[data-dialog-open=id]`      | Escape and backdrop close; focus returns (`dialog.js`) |
| Steps            | `ol.steps` > `.step` with `.step-number`                                 | Real sequences only                                    |
| Syllabus table   | `.syllabus` > `table.syllabus-table` with `td[data-label]`               | Stacks into blocks under 640 px                        |
| Theme toggle     | any button with `[data-theme-toggle]`                                    | Saves `vedhiq.carnatic.site.theme`                     |

Icons come from the original sprite `assets/icons/icons.svg` (24 px grid, 1.75 stroke,
`currentColor`): `<svg class="icon" aria-hidden="true"><use href="…/icons.svg#i-name" /></svg>`.
Decorative icons are hidden from assistive technology; icon-only buttons have an
`aria-label`. **No emoji** anywhere in the interface.

## 7. Music components

These look and behave the same in every module. Do not restyle them per module; extend
them here.

### Notation

- Swaras in `--font-notation`, bold, sized to the container (`--notation-min` to
  `--notation-max`), spaced evenly across the line.
- Sthana number as a subscript to the right: R<sub>1</sub>, G<sub>3</sub>.
- Upper octave: dot above (`.sw.is-upper`). Lower octave: dot below (`.sw.is-lower`).
- Karvai: a muted comma (`.sw.is-karvai`).
- Bars: `|` between angas, `‖` at the end of a line, in muted colour.
- The swara sounding now: kumkum background (`.sw.is-on`). The line being played:
  highlight background (`.notation-line.is-current`).
- On narrow containers the line label moves above the swaras; swaras never wrap mid-line.
- Rendered from data by `components/notation-view.js`; never hand-typed in page markup
  except as a static example.

### Tala

- `components/tala-strip.js` renders any tala from its angas: one cell per count with the
  count number and its action (Clap, Little, Ring, Middle, Index, Thumb, Wave), grouped
  under the anga name (Laghu, Dhrutam, Anudhrutam).
- The current count turns kumkum and grows slightly (`--beat-pop`).
- `components/hand.js` draws the hand for each action (the original apps' drawing, coloured
  by the `--color-hand-*` tokens). Beside it: the action in words, "Count n of N", and the
  avartanam.

### Sruti, tempo, swara selection and audio

- **Sruti:** a native select of the twelve kattai settings, labelled "1.5 kattai (C♯)";
  default 1.5. Optional fine tuning slider, −50 to +50 cents in steps of 5.
- **Tempo:** slider 30 to 120 bpm in steps of 2 (default 60), with Slower and Faster
  buttons and the value shown in bpm. While playing, a new tempo applies from the next
  start (as in the original apps); the player says so.
- **Speed:** segmented choice of 1st, 2nd, or 1st then 2nd. Changing it stops playback.
- **Swara picker:** one button per swara of the raga plus upper Sa; pressing plays the
  swara at the chosen sruti and selects it (`components/swara-picker.js`).
- **Audio controls:** Start/Stop, and toggles for Tala (clicks), Swaras, Drone and Repeat.
  Space starts and stops when focus is not in a control. On phones the Start button lives
  in the centre of the tab bar.
- **Sound starts only from a user gesture.** Never autoplay. If audio cannot start, the
  player says "Sound is not available in this browser." Do not claim iPhone silent-switch,
  background or lock-screen behaviour without real-device testing.

### Player contract

`components/player.js` wires the pieces together. Required markup (see the homepage and the
styleguide for complete examples):

```html
<section
  id="player"
  class="player"
  data-player
  data-exercise="…/exercise.json"
  data-tala="adi"
  data-store="module-slug"
  data-loop
  data-space
>
  <div class="player-band">
    <div class="hand" data-hand>…[data-action] [data-count] [data-avartanam]…</div>
    <div class="tala" data-tala-strip></div>
    <button class="btn-start btn" data-start aria-pressed="false">…</button>
  </div>
  <div class="player-sheet notation" data-notation></div>
  <div class="player-controls">…tempo, sruti, speed, sound toggles…</div>
  <p class="sr-only" data-status aria-live="polite"></p>
</section>
```

Playback timing, synthesis and control behaviour come from `assets/js/core/` and are
**not** a design decision: they are fixed by the original apps and pinned by regression
tests (`tests/unit/{sruti,tala,scheduler,audio}.test.js`). Design changes must never alter
them.

## 8. Tones: calm and playful

The default tone is calm. Children's modules add `data-tone="playful"` to `<body>` (or to
a single component, as the homepage does when "A child" is chosen). The playful tone:

- uses larger radii, larger body text and larger notation;
- makes the beat cells and the hand larger;
- uses a springy easing for beat pops.

It keeps the **same colours, fonts, icons and layout**, so the brand is unchanged. Tests
fail if the playful tone overrides a colour or font token.

## 9. Accessibility (WCAG 2.2 AA)

- Contrast as in section 3; never rely on colour alone.
- Every page: `lang`, a skip link to `#main`, landmarks (`header`, `nav`, `main`,
  `footer`), one `h1`, headings in order.
- Visible focus on every control: 3 px ring in `--color-focus` with a 2 px offset.
- Keyboard: everything reachable with Tab; tabs use arrow keys; dialogs trap focus and close
  with Escape; Space starts and stops practice.
- Targets at least 44 × 44 px (inline links in prose excepted).
- Live updates: start, stop and settings changes are announced through a polite live region;
  individual beats are not announced.
- Forms: every control has a visible label; groups use `fieldset` and `legend`.
- Respect `prefers-reduced-motion` (all durations become 0) and `prefers-color-scheme`.
- Pages zoom to 400% without loss of content; text resizes with the browser.

## 10. Rules for every page and module

A page complies with this design system when:

1. It links `tokens.css`, `base.css`, `components.css` and `layout.css` in that order,
   loads `theme-init.js` in the head and `app.js` as a module, and declares the
   Content-Security-Policy used by the homepage.
2. It uses the shell from `templates/module/index.html`: skip link, `.app` with `.rail` and
   `main#main`, and the `.tabbar`.
3. Its own CSS (if any) uses tokens only: no hex or rgb colours, font names, ad hoc shadows
   or `@font-face`.
4. It has no inline `style` attributes, `<style>` blocks, inline scripts or event-handler
   attributes (the CSP forbids them).
5. It shows music with the components in section 7, never with its own notation or tala
   styling.
6. It stores settings only through `core/storage.js` (`vedhiq.carnatic.<module>.<key>`).
7. It uses icons from the sprite, never emoji.
8. It passes `npm run check` and the visual QA in section 13 with no problems.

Items 1 to 4 and 7 are checked automatically for the homepage, the styleguide, the template
and every `modules/*/index.html`.

## 11. Motion

| Token                | Value  | Use                         |
| -------------------- | ------ | --------------------------- |
| `--duration-instant` | 80 ms  | Beat pop, button press      |
| `--duration-fast`    | 150 ms | Hover and colour changes    |
| `--duration-base`    | 240 ms | Dialog entrance             |
| `--duration-slow`    | 400 ms | Reserved for larger reveals |

Easing: `--ease-out` by default; `--ease-spring` overshoots in the playful tone only. No
scroll-triggered animations, no looping decoration. Under `prefers-reduced-motion: reduce`
every duration is 0 and the beat pop is off; the count still changes colour.

## 12. Writing

- Sentence case; no all-caps labels; no "→" in buttons.
- Buttons name the action: "Start", "Change sruti", "Got it".
- Explain from the learner's side: "Turn palm up", "Count 3 of 8".
- Use correct musical terms (sruti, kattai, laghu, dhrutam, avartanam, sthana) and explain
  each the first time a beginner meets it, as the Adi tala dialog does.
- Never invent content: notation, lyrics and raga data appear only when registered and
  `cleared` in the content register.

## 13. Quality assurance

Run before every pull request:

- `npm run check`: lint, format, licences, unit tests (including design tokens, design
  compliance and musical regression) and browser tests on desktop Chromium and WebKit,
  iPhone, Android and iPad.
- `npm run qa:visual`: screenshots of the homepage and styleguide at 390, 768, 1024, 1440
  and 1920 px in light and dark, including the playing state and an open dialog, with an
  audit for contrast, target size, overflow, console errors and outside requests. Look at
  the screenshots, not just the report. Output: `design/screenshots/site/`.

Browser tests (`tests/e2e/design-system.spec.js`) also check keyboard navigation, focus
visibility, the theme toggle, tabs, the dialog, and that playback events keep exact
musical timing after any design change.

## 14. Changing the design system

1. Propose the change here first (what, why, which components).
2. Change tokens before components, and components before pages.
3. Update the styleguide so the change is visible.
4. Run `npm run check` and `npm run qa:visual`; review the screenshots in both themes and
   tones.
5. Record significant decisions in `docs/ARCHITECTURE.md` (decision log).
