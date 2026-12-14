# Triada - Triad Explorer: flow spec

Status: decided in the design session that closed the wayfinding map (tienviitta/triada#3). Terms are defined in `GLOSSARY.md`. The sketch is kept locally, not committed.

## Goal

A player builds a chord progression and sees the triad core of each chord on the fretboard, on one page, in a fixed top-to-bottom flow.

## Flow

Each step narrows the next. Steps 1 to 3 are needed before step 4 shows anything. Step 4 may keep its defaults.

1. **Key.** Pick one of the 12 roots (C through B) and a mode, major or minor: 24 keys in total. Default root: C (from the earlier draft). Default mode: major (an assumption, to confirm).
2. **Style** (not in this version). The style picker is removed from the page for now and may return later, for example as an AI-assisted feature. The URL keeps its `style` field (`pop` by default) so that nothing needs to change when it returns.
3. **Parts.** Build the song structure. Each part is a row of chord boxes.
   - Add a part with the **+** below the last row. A new part starts empty.
   - Each part has one of seven labels: Intro, Verse, Pre-Chorus, Chorus, Bridge, Solo, Outro. Rows show the full label, with no visible caption. Several parts may share a label, and parts are not numbered.
   - Add a chord to a row with the row's **+**. The player picks from the chords in the selected key. Free text is not allowed.
   - Each chord box shows its key-relative Roman numeral above the chord name, for example `I` over `C`, `vi` over `Am`. There is no toggle between numerals and names.
   - Remove a chord with its **−**.
   - Automatic chord generation from a style is out of scope.
4. **Fretboards.** Below the progression, every part is shown in song order, in the same card style as the progression. Each chord in a part gets one board. There is no Show button and no selected part. Each board draws every inversion of that chord's triad on the chosen string set, within the chosen fret span. Parts flow into two columns on wide screens and one on narrow ones. Each part stays whole in one column, and its boards stack in that column so each one is large enough to play from.
   - **Fret span.** It always starts at fret 0. The player sets its end from 1 to 15. Default: 15. One setting, shared by all parts.
   - **String set.** One of the four adjacent sets (6-5-4, 5-4-3, 4-3-2, 3-2-1). One global setting, shared by all parts, like the fret span. Default: 3-2-1, as in the earlier triad view. Per-part string sets are future work.
   - The board marks the triad core of its chord on the chosen string set, with the root, third and fifth labelled by role. Inversions never overlap, so they share one board rather than separate ones.
   - Each board is headed by the chord name and its numeral. Colour marks no role; the role labels (R, 3, 5) carry that information.
   - The string set is one global setting for now. The layout reads it per part, so part-specific sets can be added later.

## Chord rules

- Only the four triad qualities are supported: major, minor, diminished, augmented.
- A chord shows its **triad core**: its root, third and fifth in its base triad quality. Extensions are dropped, so G7 shows G major and Cmaj9 shows C major.
- Suspended chords (sus2, sus4) have no third, so they show nothing.
- Richer chord types (7ths and others) are deferred to a later version.

## Roman numerals

- Numerals are relative to the selected key.
- Changing the mode keeps each chord on its scale degree: `vi` in major becomes `VI` in minor, and `I` becomes `i`.
- Quality is marked in the numeral: uppercase for major (I, IV, V), lowercase for minor (ii, iii, vi), a degree sign for diminished (vii°), a plus for augmented (III+).
- A chord from outside the key shows a flat prefix (♭VII) when the player has chosen it. Otherwise it follows the same rules as any other chord: its triad core, all inversions, and the same numeral style.

## Chord labels

Chord boxes, the add-chord picker and the board headings show a short name: the root, with `m` for minor, as in `C`, `Dm`, `Am`. Major needs no suffix. Diminished and augmented keep their word, as in `B dim`. The fretboard's hover readout keeps the full name (for example "C major"), for screen readers.

## Part labels

Intro, Verse, Pre-Chorus, Chorus, Bridge, Solo, Outro. The set follows the sources listed in the earlier draft (Fender, Worship Guitar Academy, and Ultimate Guitar's examples). It is a proposal, not a published standard.

## Shareable state (URL hash)

The whole flow state lives in the URL. There is no backend store. Links to today's triad view (`#Fs-dim-432-notes-inv1`) need not keep working.

Rules:

- The hash starts with a version marker, `v2`.
- The format is readable, in the style of today's hash. No compression.
- A field at its default value is left out and restored on load. The key's mode is never left out.
- The key is written as root plus mode, with the mode as `maj` or `min`. A sharp is written `s`, as today.
- The fret span and string set are written as `span` and `str` fields. Example: `str432`. The default (3-2-1) is left out.
- Chords are written as numerals.
- Parts are written as `Label:` followed by the numerals separated by dots. Parts are separated by underscores.
- The triad-view label-mode and inversion controls are not part of the flow's URL.

Illustrative example (not authoritative): `#v2-Fs-min-pop-Intro:i.VI.III.VII_Verse:i.VI.III.VII`. Here `span15` is the default, so it is left out. Where a value is not spelled out above, the rules govern, not the example.

## Fit on narrow screens

The fretboard must fit a narrow screen without horizontal scrolling. The whole SVG scales down to the available width, and the fret spacing stays the same. There is no minimum size: the board keeps shrinking to fit, so on very narrow phones the dots and strings get small. The current code draws a fixed 60 units per fret (`src/ui/fretboardSvg.ts:9`), about 972 units wide at 15 frets; the scaling, not a change to the spacing, makes it fit.

## Identity

- Page title and heading: **Triada - Triad Explorer**.
- Logo: `public/logo.svg`, shown in the page header and used as the browser-tab icon (`<link rel="icon">`). It is a blue square with four strings and three dots for a triad.

## Where it lives

- `src/flow/flowState.ts`: the flow state, parts, span, string set, and the `v2` URL format.
- `src/theory/key.ts`: the diatonic chords of a key, numerals, the mode remapping and the chord labels.
- `src/ui/flowView.ts`: the page: key, progression, fretboards.
- `src/ui/fretboardSvg.ts`: the SVG renderer; `src/fretboard/voicings.ts` finds the shapes.
- `src/styles.css`: layout, including the two-column part flow and the one-column breakpoint at 760px.

The triad view that this flow replaces (`src/ui/state.ts`, `src/ui/controls.ts`) has been removed.

## Open items

None. Every decision in this spec is settled.

## Not in this version

- Automatic chord generation from a style.
- Audio playback.
- Saving or sharing progressions beyond the URL.
- Scale and pentatonic overlays.
- Chord types beyond the four triad qualities.
