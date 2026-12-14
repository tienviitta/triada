import { displayName, spellAbove, type Note } from './notes';
import { buildTriad, type Quality, triadName } from './triads';

export type Mode = 'maj' | 'min';

/** Semitones above the key root for each scale degree (0-based). */
const SCALE: Record<Mode, readonly number[]> = {
  maj: [0, 2, 4, 5, 7, 9, 11],
  min: [0, 2, 3, 5, 7, 8, 10],
};

/** Triad quality of each diatonic degree, in the same order as SCALE. */
const DEGREE_QUALITY: Record<Mode, readonly Quality[]> = {
  maj: ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'],
  min: ['min', 'dim', 'maj', 'min', 'min', 'maj', 'maj'],
};

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;

export interface DiatonicChord {
  /** Key-relative Roman numeral, cased and marked by quality (ii, vii°, …). */
  numeral: string;
  root: Note;
  quality: Quality;
  /** e.g. "D minor": the triad core the fretboard draws. */
  name: string;
}

/** Roman numeral for a degree, cased by its triad quality. */
export function numeralFor(degree: number, quality: Quality): string {
  const base = NUMERALS[degree]!;
  switch (quality) {
    case 'maj':
      return base;
    case 'min':
      return base.toLowerCase();
    case 'dim':
      return base.toLowerCase() + '°';
    case 'aug':
      return base + '+';
  }
}

const ROMAN = /^(♭?)(VII|VI|V|IV|III|II|I|vii|vi|v|iv|iii|ii|i)(°|\+)?$/i;

/**
 * Re-express a numeral in another mode, keeping its scale degree: `vi` in
 * major becomes `VI` in minor. Borrowed chords (with a flat) and anything
 * unrecognised are returned unchanged.
 */
export function remapNumeral(numeral: string, to: Mode): string {
  const match = ROMAN.exec(numeral);
  if (!match || match[1]) return numeral;
  const degree = NUMERALS.indexOf(match[2]!.toUpperCase() as (typeof NUMERALS)[number]);
  if (degree < 0) return numeral;
  return numeralFor(degree, DEGREE_QUALITY[to][degree]!);
}

/** The seven diatonic chords of a key, in degree order. */
export function diatonicChords(root: Note, mode: Mode): DiatonicChord[] {
  return SCALE[mode].map((semitones, degree) => {
    const chordRoot = spellAbove(root, degree, semitones);
    const quality = DEGREE_QUALITY[mode][degree]!;
    return {
      numeral: numeralFor(degree, quality),
      root: chordRoot,
      quality,
      name: triadName(buildTriad(chordRoot, quality)),
    };
  });
}

/** Short chord label for the chord boxes and boards: "C", "Am", "B dim". */
export function chordLabel(chord: DiatonicChord): string {
  const suffix: Record<DiatonicChord['quality'], string> = { maj: '', min: 'm', dim: ' dim', aug: ' aug' };
  return displayName(chord.root) + suffix[chord.quality];
}
