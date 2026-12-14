# Research: what assumes a 15-fret limit

> **Historical.** Written for the earlier triad view. The files it cites as `src/ui/state.ts` and `src/ui/controls.ts` have since been removed; the flow's state now lives in `src/flow/flowState.ts`. The fret-limit findings still apply to `src/fretboard/` and `src/ui/fretboardSvg.ts`.

Issue: tienviitta/triada#8

## Question

What in the fretboard code assumes the fretboard stops at fret 15, or would be touched by a 0–30 fret span (default 0–15) as proposed in `docs/design/triada-ui-flow.md`?

## Short answer

Only one constant encodes the limit: `DEFAULT_MAX_FRET = 15` (`src/fretboard/tuning.ts:35`), which `main.ts` passes to both the voicing search and the SVG renderer. The voicing and SVG code otherwise takes `maxFret` as a parameter, so raising the value alone would not break rendering. The real gaps for a 0–30 span are that the code always starts at fret 0 (a nut is always drawn), the URL-hash state has no span field, the SVG is sized by a fixed 60 units per fret (about 1870 px at 30 frets, which scrolls in a 1100 px column), and three tests and the README pin 15.

## Findings

Categories: **(a)** hard-coded assumption that a 0–30 span would break or mis-render; **(b)** works but visually cramped or repetitive. Paths are repo-relative. "Touch" describes what a 0–30 span would need to change at that line.

| file:line | what it assumes | cat | what a 0–30 span would touch |
|---|---|---|---|
| `src/fretboard/tuning.ts:35` | `DEFAULT_MAX_FRET = 15`, the only fret-count constant in `src/`. Imported at `src/main.ts:4` and `src/fretboard/voicings.ts:3`. | a | The single default. Raising it changes every board. A span needs its own value, not this default. |
| `src/main.ts:35` | `findVoicings(..., { maxFret: DEFAULT_MAX_FRET })`. No span from state or UI reaches the search. | a | Read a span value from state and pass it here. |
| `src/main.ts:41` | `renderFretboard(..., { maxFret: DEFAULT_MAX_FRET })`. Same value drives the SVG width. | a | Same span value passed to the renderer. |
| `src/fretboard/voicings.ts:57-59` | Triple loop `f0..f2` runs from `0` to `maxFret`. The lower bound is fixed at 0. | a | A span starting above 0 (for example 12–24) is not generated. Needs a `minFret` option. Max is parametric. |
| `src/fretboard/voicings.ts:51` | `maxFret = DEFAULT_MAX_FRET` in the options default. Any caller that omits it gets 15. | a | Callers must pass the span explicitly, or the default silently stays 15. |
| `src/fretboard/voicings.ts:42` | Doc comment "16³ ≈ 4k" assumes 0–15 (16 values per fret). | a (doc) | At 0–30 this is 31³ ≈ 30k iterations. Still cheap, but the comment is wrong. |
| `src/ui/fretboardSvg.ts:9` | `FRET_W = 60` fixed per fret. | b | Width is linear in span: 0–15 gives 972 units, 0–30 gives 1872 units. Fret spacing does not shrink as real frets do. |
| `src/ui/fretboardSvg.ts:51-53` | `width = NUT_X + maxFret * FRET_W + 16`. Parametric, but sets the SVG size. | b | 0–30 is about 1872 wide, so it becomes a horizontal scroll. |
| `src/ui/fretboardSvg.ts:56-57` | `viewBox`, `width` and `height` attributes are fixed. The SVG does not scale. | b | Same as above: no responsive shrink. |
| `src/styles.css:50` and `src/styles.css:88-94` | `main` is capped at 1100 px. `.board` has `overflow-x: auto`. | b | A 0–30 neck scrolls inside `.board` rather than wrapping or shrinking. |
| `src/ui/fretboardSvg.ts:11, 66, 79` | The nut is always drawn at `NUT_X`, and the wood rect starts there. Open-string area sits left of it (`:83`). | a | A span starting above 0 would still draw a nut and open-string area that are not there. Needs a nut-less mode. |
| `src/ui/fretboardSvg.ts:37-38` | `fretX(0) = OPEN_X`, other frets use `NUT_X + (fret - 0.5) * FRET_W`. Works for any fret number. | ok | No change. Listed because it is a fret-position function that could otherwise look like a limit. |
| `src/ui/fretboardSvg.ts:15` | `INLAYS = [3, 5, 7, 9, 15, 17, 19, 21]`. No inlay at 27 or 29. | b | Frets 27 and 29 would be bare. Cosmetic, but the spec should say what to show. |
| `src/ui/fretboardSvg.ts:16` | `DOUBLE_INLAYS = [12, 24]`. Only up to 24. | b | Same as above, for 27–30. |
| `src/ui/state.ts:9-16` | `AppState` has no fret or span field. | a | A span needs a new field, and the hash format needs a new key. |
| `src/ui/state.ts:31-36` | `serializeState` writes root, quality, string set, `notes` and `inv` only. | a | A span can't round-trip through the URL until a key is added. |
| `src/ui/state.ts:38-50` | `parseState` ignores unknown tokens and has no range check for frets. | a | A span parser needs its own range check (0–30) and default (0–15). |
| `src/ui/controls.ts:14-46` | `FIELDS` has no span control. | a | A new select (or two numeric inputs for start and end) is needed. |
| `src/ui/fretboardSvg.test.ts:11` | `base = { maxFret: 15, ... }` hard-codes 15, not `DEFAULT_MAX_FRET`. | a (test) | Tests would keep passing at 15 while the app uses another value. Should reference the constant or a fixture. |
| `src/ui/fretboardSvg.test.ts:20` | Asserts `.fret` count is 15 for the base fixture. | a (test) | Passes only because the fixture is 15. A 0–30 test needs its own expected count (30 wires, or 31 with the nut). |
| `src/fretboard/voicings.test.ts:30` | Expects `'15-15-14'` for C major on 6-5-4. | a (test) | Only passes with the default search range at least 15. It proves 15 is reachable, not that 16–30 work. |
| `src/fretboard/voicings.test.ts:92` | `v.maxFret + 12 <= 15` is a hard-coded bound in the "repeat 12 frets up" check. | a (test) | Under 0–30 this check still only covers shapes that end by fret 15. Shapes at 16–30 are not checked. Needs `DEFAULT_MAX_FRET` or a span value. |
| `README.md:3` | Says triads are drawn "up to the 15th fret". | a (doc) | Public claim. Must change if the default or range changes. |
| `docs/design/triada-ui-flow.md:44` | Draft spec says "The current code limits the fretboard to the 15th fret". | a (doc) | Accurate today (`tuning.ts:35`). Needs updating when the spec is accepted. |

Repetition (not a limit, but relevant to 0–30): `src/fretboard/voicings.ts:57-93` returns every shape up the neck. Shapes repeat every 12 frets, which `voicings.test.ts:90-93` confirms. A 0–30 span would draw each shape two or three times. That is cramped, category (b).

Cause, per the product owner: the pattern repeats at fret 12 because fret 12 is an octave above the nut (the open string). This is music theory rather than code, so it is not verified against a source here. It is the reason the repetition above is expected and not a bug.

## Ruled out: uses of 15 that are not fret limits

- `src/styles.css:14` `--inv-2: #15803d` and other hex colours containing "15" (for example `#161514` at `:24`). Colour codes.
- `src/styles.css:104`, `:118` `.fret`, `.fret-number` class names. Name collision with "fret", not a limit.
- `index.html:15-17` list items with `inv-*` swatches. No fret meaning.
- `src/fretboard/voicings.test.ts:12`, `:59` `4 frets`, `:85-87` "first 12 frets", `:56` `frets` in shape offsets. Shape assertions, not a ceiling.
- `src/fretboard/voicings.ts:67` `m2 - m0 < 12`. Octave check in semitones.
- `src/fretboard/voicings.ts:63` `maxStretch = 4`. Span of frets within one shape, independent of neck length.
- `src/ui/fretboardSvg.ts:83` `0.8 + (s.number - 1) * 0.3`. Stroke width, not frets.

No production code found that hard-caps at 15 apart from `DEFAULT_MAX_FRET`. No `15` appears in `src/theory/` (grep `15|fret` returned nothing there).

## Open facts the spec still needs

- Whether a span's start can be above fret 0. The draft (`docs/design/triada-ui-flow.md:23`) says "a range from 0 up to 30", which is ambiguous. Code (`voicings.ts:57`, `fretboardSvg.ts:11`) only supports a start of 0.
- What a nut-less neck should look like when the span starts above 0, and whether open strings are shown.
- Whether fret 30 is a hard product ceiling. Nothing in code sets 30; the number comes only from the draft.
- Whether frets 27 and 29 should get inlays, and whether a double inlay should move with the 24-fret marker.
- Whether a fixed 60 units per fret is acceptable, or whether real fret spacing (narrowing toward the body) is needed for extended necks. Code uses constant spacing (`fretboardSvg.ts:9`).
- Hash format for the span (new key, or a new version of the hash, per `triada-ui-flow.md:45`). Not determined from code.
- Whether the 1872-unit board is acceptable on narrow screens. Not measured; no layout was rendered.
- Performance at 0–30 (about 30k triple iterations per part) was estimated from `voicings.ts:57-59`, not benchmarked.
- The built output in `dist/` was not read; this review covers source only.
- Tests and the app were not run; findings are from reading code.
