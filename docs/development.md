# Development notes

Notes for working on the code: commands, architecture and conventions. The user-facing overview is in [README.md](../README.md).

Triada is a static, framework-free TypeScript + Vite site that draws every close-voiced guitar triad shape for a chosen root, quality and string set. There are no runtime dependencies. Use Node.js 24, the version Netlify builds with.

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

Layers depend only downwards: `theory` → `fretboard` → `ui` → `main.ts`.

- **`src/theory/`** is pure music theory with no guitar or DOM. Notes are *spelled* (`{letter, accidental}`), not bare pitch classes, so F♯ and G♭ stay distinct. `spellAbove(from, letterSteps, semitones)` gives the 3rd and 5th the correct letter, which is how B♭ minor comes out as B♭–D♭–F. ASCII names (`F#`, `Bb`) are used for parsing and URLs. `displayName` produces the ♯/♭/𝄪/𝄫 symbols.
- **`src/fretboard/`** maps a triad onto strings. `findVoicings` brute-forces every fret triple on the three strings. It keeps a triple when each triad tone appears exactly once, pitch rises from low to high string, the span is under an octave and the stretch is at most `maxStretch` frets. Close voicing falls out of these constraints, so there is no special case for the G→B major third. Inversion is decided by the bass note's role. Strings are numbered the usual way (1 = high E); tuning entries carry MIDI pitches so octaves can be compared.
- **`src/ui/`** is the browser layer.
  - `state.ts` holds `AppState` and its URL-hash format: `#C-maj-321[-notes][-inv0|1|2]`, with `#` in a root written as `s`. `parseState` falls back to the defaults field by field for invalid input.
  - `controls.ts` builds the selectors from the theory and tuning constants.
  - `fretboardSvg.ts` renders an SVG with one `.voicing` group per shape. Each group carries a `data-description` attribute.
- **`src/main.ts`** wires the layers together. A control change updates the state and calls `history.replaceState` before re-rendering. A `hashchange` event (manual URL edit) re-parses the state and syncs the controls. The hover/focus readout uses event delegation on `#board` and reads `data-description`, so it survives re-renders.

When you add an option (a quality, a string set or a root), add it to the constant in `theory` or `fretboard`, such as `QUALITIES` or `STRING_SETS`. The controls and the hash validation read from those constants.

`vite.config.ts` sets `base: './'` so the build works from any sub-path.

### Deployment

Netlify project `triada-explorer`, configured in `netlify.toml`. Deploys are **manual**: pushing to GitHub does not publish. Run `npm test` first, then `netlify deploy` for a draft preview or `netlify deploy --prod` for production.
