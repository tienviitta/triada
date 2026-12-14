# Triada - Triad Explorer

An interactive fretboard explorer for guitar chord progressions and triads. Pick a key, build a progression from its chords, and Triada draws every close-voiced triad shape of each chord on one string set, up to the 15th fret, with root position and both inversions shown together.

**Live:** https://triada-explorer.netlify.app

## Features

Triada combines chord prgression generator with triad visualizer for all keys, major and minor, and provides tool to visualize triads for different string sets.

- **Keys** generate progressions in all 12 major and 12 minor keys, styles: pop, rock, blues, jazz, folk, ballad, EDM, worship, country, R&B, metal, reggae and Roman numeral analysis for every generated chord.
- **Triads:** for 12 roots × 4 qualities (major, minor, diminished, augmented) on the four adjacent string sets (6-5-4, 5-4-3, 4-3-2, 3-2-1), in standard tuning.

### Keys

> **Planned, not in this version.** The current app builds progressions by hand from the key's diatonic chords. The style picker has been removed from the page for now, and the URL still carries a `style` field for a later version. The text below describes the planned generator.

Outputs progressions for you instead of asking you to build them. Pick any of the 24 keys (12 major + 12 minor) and one of 12 musical styles. The tool maps Roman numeral templates to chord names in your chosen key, displays both the chord and its scale-degree role, and plays the result back with real sampled acoustic, electric, or classical guitar sounds. Re-roll for unlimited variations within the same style. [Chord Progression Generator](https://guitartoolhub.com/chord-progression-generator)

- Generate progressions in all 12 major and 12 minor keys
- 12 styles: pop, rock, blues, jazz, folk, ballad, EDM, worship, country, R&B, metal, reggae
- Roman numeral analysis for every generated chord
- Built-in playback with acoustic, electric, and classical guitar
- Adjustable BPM from 60 to 180
- Click any chord for its finger diagram
- Re-roll for unlimited variations within a style
- Send the result to the Chord Progression Player to customize strumming

### Triads

Triads visualizer maps the four triad types — major, minor, diminished, and augmented — on a 3-string set, in any key. A triad is the three-note core of a chord: the root, the third, and the fifth. Each dot is labelled with its role, so you can see which note is the third (the note that decides whether a triad sounds major or minor) and which is the fifth (the note that separates diminished from augmented). Ideal for learning triad inversions, building chord vocabulary up the neck, and understanding how chords are constructed. [Triads Visualizer](https://guitartoolhub.com/guitar-triads)

- **Inversions:** root position, 1st and 2nd inversion, shown side by side for each chord.
- **Labels:** each dot shows its chord role (R / 3 / 5). Chords are labelled `C`, `Am`, `B dim`.
- **Shareable URLs:** the whole progression is kept in the URL hash, e.g. `#v2-Fs-min-pop-span12-str432-Verse:I.vi.IV.V` (a sharp is written `s`).
- **Accessible:** shapes can be reached with the keyboard, and a live readout names the shape under the pointer or focus. Light and dark themes follow the system setting.
- **All 4 triad types:** major, minor, diminished, augmented
- **Root, 3rd, and 5th** labelled with the major-scale formula (1 3 5, 1 ♭3 5, etc.)
- **One 3-string set** for compact triad shapes, with the fret span up to the 15th fret

## Development

### Getting started

Requires Node.js 24 (the version Netlify builds with, see `netlify.toml`).

```sh
npm install
npm run dev        # dev server at http://localhost:5173
```

### Scripts

| Command              | What it does                                      |
| -------------------- | ------------------------------------------------- |
| `npm run dev`        | Start the Vite dev server with hot reload         |
| `npm run build`      | Type-check, then build the production site to `dist/` |
| `npm run preview`    | Serve the built `dist/` locally                   |
| `npm test`           | Run the unit tests once (Vitest)                  |
| `npm run test:watch` | Run the tests in watch mode                       |
| `npm run typecheck`  | Type-check without building                       |

### Project structure

```
src/
├── theory/            Music theory with no DOM
│   ├── notes.ts       Spelled notes, parsing and display names
│   ├── triads.ts      Triad construction and quality names
│   ├── key.ts         Diatonic chords of a key, numerals and chord labels
│   └── *.test.ts
├── fretboard/         Mapping theory onto the guitar
│   ├── tuning.ts      Standard tuning and string sets
│   ├── voicings.ts    Finds every playable voicing and its inversion
│   └── *.test.ts
├── flow/              App state and the shareable URL (v2)
│   ├── flowState.ts   Flow state, parts, span, string set, URL (de)serialisation
│   └── flowState.test.ts
├── ui/                Browser layer
│   ├── flowView.ts    The flow page: key, progression, fretboards, controls
│   ├── fretboardSvg.ts SVG fretboard renderer
│   └── *.test.ts
├── main.ts            Holds the state, writes the URL hash, re-renders on change
└── styles.css
public/
└── logo.svg           Logo in the page header and the browser tab
```

Dependencies only point downwards: `theory` knows nothing about the guitar, and `fretboard` knows nothing about the DOM. That keeps the core logic easy to unit test. Tests sit next to the code they cover (`*.test.ts`).

The app is plain TypeScript on [Vite](https://vite.dev), with no UI framework and no runtime dependencies.

### Deployment

The site is hosted on Netlify (project `triada-explorer`). The build settings are in `netlify.toml`.

Deploys are manual: pushing to GitHub does **not** publish the site. To publish the current working tree:

```sh
netlify deploy --prod      # builds, then deploys dist/ to production
netlify deploy             # draft deploy with a preview URL, for checking first
```

Run `npm test` before deploying. The CLI must be logged in (`netlify login`) and the folder linked to the project (`netlify link`).

## License

[MIT](LICENSE) © 2026 Petri Väisänen
