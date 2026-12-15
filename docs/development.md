# Development notes

Notes for working on the code: commands, architecture and conventions. The user-facing overview is in [README.md](../README.md).

Triada - Triad Explorer is a static, framework-free TypeScript + Vite site. For a progression built from a key's diatonic chords, it draws every close-voiced triad shape of each chord on one string set, up to the 15th fret. There are no runtime dependencies. Use Node.js 24, the version Netlify builds with.

### Feature workflow

Feature work follows this chain, every time:

grill-with-docs → to-spec → to-tickets → implement → code-review → retro

- **retro** always runs after a build, even a smooth one. It reviews how the chain went and proposes environment improvements (checks, pointers, standards).
- **code-review** is the reviewer agent that retro most often tunes.

Use the `mattpocock-skills` plugin skills for each step. `ask-matt` routes when unsure which skill applies.

### Commands

```sh
npm run dev                              # Vite dev server, http://localhost:5173
npm run build                            # tsc --noEmit, then vite build → dist/
npm test                                 # vitest run (all tests once)
npx vitest run src/theory/triads.test.ts # one test file
npx vitest run -t "labels dots"          # tests whose name matches
npm run typecheck                        # tsc --noEmit only
```

There is no linter. `tsc` runs in strict mode with `noUncheckedIndexedAccess`, `noUnusedLocals`/`Parameters` and `verbatimModuleSyntax`, so type-only imports must use `import type` / `type X`.

Tests sit next to the code they cover (`src/**/*.test.ts`) and run in the `node` environment by default. Tests that need a DOM opt in with a `// @vitest-environment jsdom` first line (see `src/ui/fretboardSvg.test.ts`).

### Architecture

Layers depend only downwards: `theory` → `fretboard` → `flow` → `ui` → `main.ts`.

- **`src/theory/`** is pure music theory with no guitar or DOM. Notes are *spelled* (`{letter, accidental}`), not bare pitch classes, so F♯ and G♭ stay distinct. `spellAbove(from, letterSteps, semitones)` gives the 3rd and 5th the correct letter, which is how B♭ minor comes out as B♭–D♭–F. ASCII names (`F#`, `Bb`) are used for parsing and URLs. `displayName` produces the ♯/♭/𝄪/𝄫 symbols.
  - `triads.ts`: triad construction (`buildTriad`) and quality names.
  - `key.ts`: the seven diatonic chords of a key (`diatonicChords`), their Roman numerals (`numeralFor`), the numeral conversion when the mode changes (`remapNumeral`, which keeps the scale degree), and the short chord labels shown on the page (`chordLabel`: `C`, `Am`, `B dim`).
- **`src/fretboard/`** maps a triad onto strings. `findVoicings` brute-forces every fret triple on the three strings. It keeps a triple when each triad tone appears exactly once, pitch rises from low to high string, the span is under an octave and the stretch is at most `maxStretch` frets. Close voicing falls out of these constraints, so there is no special case for the G→B major third. Inversion is decided by the bass note's role. Strings are numbered the usual way (1 = high E); tuning entries carry MIDI pitches so octaves can be compared.
- **`src/flow/flowState.ts`** holds the flow's state and its shareable URL format, version `v2`:
  `#v2-<root>-<maj|min>-<style>[-span<n>][-str<set>][-<parts>]`.
  A sharp is written `s`. A field at its default is left out, except the key mode. Parts are `Label:numeral.numeral` joined by `_`. `parseFlow` drops invalid parts and numerals instead of failing, and ignores the retired `sel` field from older links. Triad-view links (`#Fs-dim-432-…`) are not read. The `style` field is still written and read, although no style picker is shown.
- **`src/ui/`** is the browser layer.
  - `flowView.ts` renders the whole page from the state: the key picker, the progression editor (parts, chord boxes and pickers) and the fretboards section, which shows every part in song order. Each chord in a part gets one board that draws all its inversions. Every control has a stable `data-focus` key, so focus returns to the same control after a rebuild.
  - `fretboardSvg.ts` renders the SVG fretboard. Each shape is a `.voicing` group with a `data-description` attribute, which feeds the hover and focus readout.
- **`src/main.ts`** keeps the current state, writes it to the URL hash with `history.replaceState` on every change, re-parses it on `hashchange`, and re-renders the page.

The page is styled in `src/styles.css`. Chord boards use one neutral colour; colour marks no role or inversion. Parts flow into two columns on wide screens and one column on narrow ones (breakpoint 760px). The neck scales to the width of its box and never scrolls sideways.

When you add an option (a quality, a string set or a root), add it to the constant in `theory` or `fretboard`, such as `QUALITIES` or `STRING_SETS`. The page and the hash validation read from those constants.

`vite.config.ts` sets `base: './'` so the build works from any sub-path. Static assets such as `public/logo.svg` are served from the site root; the page refers to them relatively.

### Deployment

Netlify project `triada-explorer`, configured in `netlify.toml`. Deploys are **manual**: pushing to GitHub does not publish. Run `npm test` first, then `netlify deploy` for a draft preview or `netlify deploy --prod` for production.
