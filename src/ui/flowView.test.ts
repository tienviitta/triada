// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { DEFAULT_FLOW, type FlowState } from '../flow/flowState';
import { renderFlow } from './flowView';

function render(state: FlowState): HTMLElement {
  const app = document.createElement('main');
  renderFlow(app, state, () => {});
  return app;
}

describe('flow page', () => {
  it('shows a note and no boards when there are no parts', () => {
    const app = render(DEFAULT_FLOW);
    expect(app.querySelectorAll('figure.board').length).toBe(0);
    expect(app.textContent).toContain('Add a song part to start.');
  });

  it('shows one board per chord, with all inversions on it', () => {
    const app = render({
      ...DEFAULT_FLOW,
      parts: [
        { label: 'Verse', chords: ['I', 'vi'] },
        { label: 'Chorus', chords: ['IV'] },
      ],
    });
    // Three chords across two parts: every part is shown, one board per chord.
    expect(app.querySelectorAll('figure.board').length).toBe(3);
    expect(app.querySelectorAll('.chord-title').length).toBe(3);
    expect(app.querySelector('.chord-title')!.textContent).toContain('I · C');
  });

  it('shows every part\'s fretboards, in song order', () => {
    const app = render({
      ...DEFAULT_FLOW,
      parts: [
        { label: 'Verse', chords: ['I'] },
        { label: 'Chorus', chords: ['IV', 'V'] },
      ],
    });
    expect(app.querySelectorAll('.fretboards .part').length).toBe(2);
    expect(app.querySelectorAll('figure.board').length).toBe(3);
    const titles = [...app.querySelectorAll('.chord-title')].map((t) => t.textContent);
    expect(titles).toEqual(['I · C', 'IV · F', 'V · G']);
  });

  it('has no Show button and no selected-part state', () => {
    const app = render({ ...DEFAULT_FLOW, parts: [{ label: 'Verse', chords: ['I'] }] });
    expect([...app.querySelectorAll('button')].some((b) => b.textContent === 'Show')).toBe(false);
  });

  it('keeps boards within the chosen fret span', () => {
    const app = render({ ...DEFAULT_FLOW, span: 5, parts: [{ label: 'Verse', chords: ['I'] }] });
    const frets = [...app.querySelectorAll('.fret-number')].map((n) => Number(n.textContent));
    expect(Math.max(...frets)).toBe(5);
  });
});

describe('key picker', () => {
  it('keeps a flat root from a shared link selectable', () => {
    const app = render({ ...DEFAULT_FLOW, root: 'Bb' });
    const key = app.querySelector<HTMLSelectElement>('select[aria-label="Key"]')!;
    expect(key.value).toBe('Bb');
  });
});

describe('focus across rebuilds', () => {
  function mount(state: FlowState): HTMLElement {
    const app = document.createElement('main');
    document.body.append(app);
    renderFlow(app, state, () => {});
    return app;
  }

  it('keeps focus on the same control after the page is rebuilt', () => {
    const state: FlowState = { ...DEFAULT_FLOW, parts: [{ label: 'Verse', chords: ['I', 'V'] }] };
    const app = mount(state);
    const span = app.querySelector<HTMLElement>('[data-focus="span"]')!;
    span.focus();
    renderFlow(app, { ...state, span: 12 }, () => {});
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Frets 0 to');
    app.remove();
  });

  it('moves focus to the part picker when the focused chord is removed', () => {
    const state: FlowState = { ...DEFAULT_FLOW, parts: [{ label: 'Verse', chords: ['I', 'V'] }] };
    const app = mount(state);
    app.querySelector<HTMLElement>('[data-focus="rm-chord-0-1"]')!.focus();
    renderFlow(app, { ...state, parts: [{ label: 'Verse', chords: ['I'] }] }, () => {});
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Add chord to part 1');
    app.remove();
  });
});

describe('mode change', () => {
  it('keeps each chord on its scale degree when the mode changes', () => {
    let next: FlowState | null = null;
    const app = document.createElement('main');
    renderFlow(
      app,
      { ...DEFAULT_FLOW, parts: [{ label: 'Verse', chords: ['I', 'vi', 'IV', 'V'] }] },
      (s) => (next = s),
    );
    const mode = app.querySelector<HTMLSelectElement>('select[aria-label="Mode"]')!;
    mode.value = 'min';
    mode.dispatchEvent(new Event('change'));
    expect(next!.mode).toBe('min');
    expect(next!.parts[0]!.chords).toEqual(['i', 'VI', 'iv', 'v']);
  });
});
