# Triada

An interactive fretboard explorer for guitar chord progressions and triads. Set key, tone, style, pick a root, a quality/type and a string set(s), and Triada draws every close-voiced triad shape of that chord progression on that set up to the 15th fret, colour-coded by inversion.

**Live:** https://triada-explorer.netlify.app

## Features

Triada combines chord prgression generator with triad visualizer for all keys, major and minor, and provides tool to visualize triads for different string sets.

- **Keys** generate progressions in all 12 major and 12 minor keys, styles: pop, rock, blues, jazz, folk, ballad, EDM, worship, country, R&B, metal, reggae and Roman numeral analysis for every generated chord.
- **Triads:** for 12 roots × 4 qualities (major, minor, diminished, augmented) on the four adjacent string sets (6-5-4, 5-4-3, 4-3-2, 3-2-1), in standard tuning.

### Keys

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

Triads visualizer maps the four triad types — major, minor, diminished, and augmented — across the full fretboard in any key, with tap-to-play audio on every note. A triad is the three-note core of a chord: the root, the third, and the fifth. Show all three tones across the whole neck, or filter to a single 3-string set to see the compact, movable triad shapes guitarists use for comping and chord melody. The third is highlighted on the neck because it's the note that decides whether a triad sounds major or minor, while the fifth separates diminished from augmented. Ideal for learning triad inversions, building chord vocabulary up the neck, and understanding how chords are constructed. [Triads Visualizer](https://guitartoolhub.com/guitar-triads)

- **Inversions:** root position, 1st and 2nd inversion, shown all together or filtered to one.
- **Labels:** show each dot as its chord role (R / 3 / 5) or as its note name, with correct enharmonic spelling (e.g. B♭ minor is B♭–D♭–F, not A♯–C♯–F).
- **Shareable URLs:** the current view is kept in the URL hash, e.g. `#Fs-dim-432-notes-inv1` (a sharp is written `s`).
- **Accessible:** shapes can be reached with the keyboard, and a live readout names the shape under the pointer or focus. Light and dark themes follow the system setting.
- **All 4 triad types:** major, minor, diminished, augmented
- **Root, 3rd, and 5th** labelled with the major-scale formula (1 3 5, 1 ♭3 5, etc.)
- **The 3rd highlighted on the fretboard** — the note that defines major vs minor
- **Whole-neck view or a single 3-string set** for compact triad shapes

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
├── theory/      Music theory with no DOM: notes, spelling, triad construction
│   ├── notes.ts
│   └── triads.ts
├── fretboard/   Mapping theory onto the guitar
│   ├── tuning.ts      Standard tuning and string sets
│   └── voicings.ts    Finds every playable voicing and its inversion
├── ui/          Browser layer
│   ├── state.ts         App state and URL-hash (de)serialisation
│   ├── controls.ts      Selector controls
│   └── fretboardSvg.ts  SVG fretboard renderer
├── main.ts      Wires state, controls and rendering together
└── styles.css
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
