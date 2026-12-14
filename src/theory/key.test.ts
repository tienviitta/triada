import { describe, expect, it } from 'vitest';
import { parseNote } from './notes';
import { chordLabel, diatonicChords, numeralFor, remapNumeral } from './key';

const chords = (root: string, mode: 'maj' | 'min') => diatonicChords(parseNote(root)!, mode);

describe('diatonic chords of a key', () => {
  it('builds C major with the right numerals and triads', () => {
    expect(chords('C', 'maj').map((c) => [c.numeral, c.name])).toEqual([
      ['I', 'C major'],
      ['ii', 'D minor'],
      ['iii', 'E minor'],
      ['IV', 'F major'],
      ['V', 'G major'],
      ['vi', 'A minor'],
      ['vii°', 'B diminished'],
    ]);
  });

  it('builds A minor with the right numerals and triads', () => {
    expect(chords('A', 'min').map((c) => [c.numeral, c.name])).toEqual([
      ['i', 'A minor'],
      ['ii°', 'B diminished'],
      ['III', 'C major'],
      ['iv', 'D minor'],
      ['v', 'E minor'],
      ['VI', 'F major'],
      ['VII', 'G major'],
    ]);
  });

  it('spells sharp keys by letter', () => {
    expect(chords('F#', 'maj')[0]!.name).toBe('F♯ major');
    expect(chords('F#', 'maj')[1]!.name).toBe('G♯ minor');
  });

  it('marks augmented triads with a plus', () => {
    expect(numeralFor(2, 'aug')).toBe('III+');
  });
});

describe('remapNumeral', () => {
  it('keeps the scale degree when the mode changes', () => {
    expect(remapNumeral('vi', 'min')).toBe('VI');
    expect(remapNumeral('I', 'min')).toBe('i');
    expect(remapNumeral('ii', 'min')).toBe('ii°');
    expect(remapNumeral('i', 'maj')).toBe('I');
  });

  it('leaves borrowed chords and unknown text alone', () => {
    expect(remapNumeral('♭VII', 'min')).toBe('♭VII');
    expect(remapNumeral('xyz', 'min')).toBe('xyz');
  });
});

describe('chordLabel', () => {
  it('drops "major" and shortens minor to m', () => {
    const labels = diatonicChords(parseNote('C')!, 'maj').map(chordLabel);
    expect(labels).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B dim']);
  });
});
