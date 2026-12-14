# Triada UI flow: spec

Status: decided in the design session that closed the wayfinding map (tienviitta/triada#3). Terms are defined in `GLOSSARY.md`. The sketch is kept locally, not committed.

## Goal

A player builds a chord progression and sees the triad core of each chord on the fretboard, on one page, in a fixed top-to-bottom flow.

## Flow

Each step narrows the next. Steps 1 to 3 are needed before step 4 shows anything. Step 4 may keep its defaults.

1. **Key.** Pick one of the 12 roots (C through B) and a mode, major or minor: 24 keys in total. Default root: C (from the earlier draft). Default mode: major (an assumption, to confirm).
2. **Style.** Pick one of 12 style chips: pop, rock, blues, jazz, folk, ballad, EDM, worship, country, R&B, metal, reggae. The style sets the key-relative chord list the player chooses from. Choosing a style generates no chords.
3. **Parts.** Build the song structure. Each part is a row of chord boxes.
   - Add a part with the **+** below the last row. A new part starts empty.
   - Each part has one of seven labels: Intro, Verse, Pre-Chorus, Chorus, Bridge, Solo, Outro. Rows show the full label. Several parts may share a label, and parts are not numbered.
   - Add a chord to a row with the row's **+**. The player picks from the chords in the selected key. Free text is not allowed.
   - Each chord box shows its key-relative Roman numeral above the chord name, for example `I` over `C`, `vi` over `Am`. There is no toggle between numerals and names.
   - Remove a chord with its **−**.
   - Selecting a row chooses it as the selected part. The selected part is identified by its position in the song, counting from 1.
   - Automatic chord generation from a style is out of scope.
4. **Fretboard.** For the selected part, the panel shows one group per chord. Each group has a board for every inversion of that chord's triad on the chosen string set, within the chosen fret span.
   - **Fret span.** It always starts at fret 0. The player sets its end from 1 to 15. Default: 15. One setting, shared by all parts.
   - **String set.** One of the four adjacent sets (6-5-4, 5-4-3, 4-3-2, 3-2-1). One global setting, shared by all parts, like the fret span. Default: 3-2-1, as in the current code (`src/ui/state.ts`). Per-part string sets are future work.
   - Each board marks the triad core of its chord on the chosen string set, with the root, third and fifth labelled by role. The three inversions of a chord are shown side by side, each labelled with its inversion: root position, 1st inversion, 2nd inversion. Their order follows the handbook's layout (root position first).
   - Each board is headed by the chord name and its inversion. Colour marks no role; the role labels (R, 3, 5) carry that information.

## Chord rules

- Only the four triad qualities are supported: major, minor, diminished, augmented.
- A chord shows its **triad core**: its root, third and fifth in its base triad quality. Extensions are dropped, so G7 shows G major and Cmaj9 shows C major.
- Suspended chords (sus2, sus4) have no third, so they show nothing.
- Richer chord types (7ths and others) are deferred to a later version.

## Roman numerals

- Numerals are relative to the selected key.
- Quality is marked in the numeral: uppercase for major (I, IV, V), lowercase for minor (ii, iii, vi), a degree sign for diminished (vii°), a plus for augmented (III+).
- A chord from outside the key shows a flat prefix (♭VII) when the player has chosen it. How such chords are treated beyond the prefix is deferred.

## Part labels

Intro, Verse, Pre-Chorus, Chorus, Bridge, Solo, Outro. The set follows the sources listed in the earlier draft (Fender, Worship Guitar Academy, and Ultimate Guitar's examples). It is a proposal, not a published standard.

## Shareable state (URL hash)

The whole flow state lives in the URL. There is no backend store. Links to today's triad view (`#Fs-dim-432-notes-inv1`) need not keep working.

Rules:

- The hash starts with a version marker, `v2`.
- The format is readable, in the style of today's hash. No compression.
- A field at its default value is left out and restored on load.
- The key is written as root plus mode. A sharp is written `s`, as today.
- The fret span and string set are written as `span` and `str` fields. Example: `str432`. The default (3-2-1) is left out.
- The selected part is written by position, counting from 1.
- Chords are written as numerals.
- Parts are written as `Label:` followed by the numerals separated by dots. Parts are separated by underscores.
- The triad-view label-mode and inversion controls are not part of the flow's URL.

Illustrative example (not authoritative): `#v2-Fs-min-pop-sel2-Intro:i.VI.III.VII_Verse:i.VI.III.VII`. Here `span15` is the default, so it is left out. Where a value is not spelled out above, the rules govern, not the example. The example's mode token (`min`) is an assumption that follows the existing quality ids; confirm it in the implementation.

## Fit on narrow screens

The fretboard must fit a narrow screen without horizontal scrolling. The whole SVG scales down to the available width, and the fret spacing stays the same. There is no minimum size: the board keeps shrinking to fit, so on very narrow phones the dots and strings get small. The current code draws a fixed 60 units per fret (`src/ui/fretboardSvg.ts:9`), about 972 units wide at 15 frets; the scaling, not a change to the spacing, makes it fit.

## Code that this spec changes

- `src/fretboard/tuning.ts:35` keeps the 15-fret default. The span needs its own value, from the state, not this default alone (research: `docs/design/research-fret-limit.md`).
- `src/fretboard/voicings.ts:57-59` starts at fret 0 and needs no change for a span that starts there.
- `src/ui/state.ts` needs the flow fields and the `v2` format. The current triad fields stay only for the triad view.
- `src/ui/controls.ts` needs the flow controls: key, style, parts, span, string set.
- Tests in `src/ui/fretboardSvg.test.ts` and `src/fretboard/voicings.test.ts` pin 15 and need updating for the new state.
- `README.md:3` says "up to the 15th fret", which remains true.

## Open items

These do not block the spec, but the implementer should settle them before building:

1. **Chords outside the key.** How they are treated beyond the flat prefix is deferred as an edge case.
2. **Mode token in the URL.** Shown as `min` or `maj` in the example, to be confirmed.

## Not in this version

- Automatic chord generation from a style.
- Audio playback.
- Saving or sharing progressions beyond the URL.
- Scale and pentatonic overlays.
- Chord types beyond the four triad qualities.
