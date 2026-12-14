import { describe, expect, it } from 'vitest';
import { DEFAULT_FLOW, parseFlow, serializeFlow, type FlowState } from './flowState';

describe('flow URL state (v2)', () => {
  it('writes defaults as the short form', () => {
    expect(serializeFlow(DEFAULT_FLOW)).toBe('v2-C-maj-pop');
  });

  it('writes non-default fields in the spec order', () => {
    const s: FlowState = {
      ...DEFAULT_FLOW,
      root: 'F#',
      mode: 'min',
      span: 12,
      stringSet: '432',
      parts: [
        { label: 'Intro', chords: ['i', 'VI', 'III', 'VII'] },
        { label: 'Verse', chords: ['i', 'VI', 'III', 'VII'] },
      ],
    };
    expect(serializeFlow(s)).toBe(
      'v2-Fs-min-pop-span12-str432-Intro:i.VI.III.VII_Verse:i.VI.III.VII',
    );
  });

  it('round-trips, including the hyphenated Pre-Chorus label', () => {
    const s: FlowState = {
      root: 'Bb',
      mode: 'maj',
      style: 'rock',
      span: 7,
      stringSet: '654',
      parts: [
        { label: 'Pre-Chorus', chords: ['ii', 'V'] },
        { label: 'Chorus', chords: ['I', 'IV', 'vii°', '♭VII', 'III+'] },
        { label: 'Solo', chords: [] },
      ],
    };
    expect(parseFlow(`#${serializeFlow(s)}`)).toEqual(s);
  });

  it('leaves out default fields and restores them on load', () => {
    const parsed = parseFlow('#v2-C-maj-pop');
    expect(parsed).toEqual(DEFAULT_FLOW);
  });

  it('drops invalid parts and numerals instead of failing', () => {
    const parsed = parseFlow('#v2-C-maj-pop-Bogus:I.V_Verse:I.nope.V');
    expect(parsed.parts).toEqual([{ label: 'Verse', chords: ['I', 'V'] }]);
  });

  it('does not read old triad-view links', () => {
    expect(parseFlow('#Fs-dim-432-notes-inv1')).toEqual(DEFAULT_FLOW);
  });

  it('clamps the span to 1 to 15', () => {
    expect(parseFlow('#v2-C-maj-pop-span30').span).toBe(15);
    expect(parseFlow('#v2-C-maj-pop-span0').span).toBe(1);
  });
});
