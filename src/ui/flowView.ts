import { buildTriad } from '../theory/triads';
import { displayName, parseNote } from '../theory/notes';
import { chordLabel, diatonicChords, remapNumeral, type DiatonicChord } from '../theory/key';
import { getStringSet, STRING_SETS, type StringSetId } from '../fretboard/tuning';
import { findVoicings } from '../fretboard/voicings';
import { renderFretboard } from './fretboardSvg';
import { MAX_SPAN, PART_LABELS, type FlowState, type Part, type PartLabel } from '../flow/flowState';

/** The twelve roots shown in the key picker, as in the sketch. */
const KEY_ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

const IDLE_READOUT = 'Hover or tab to a shape to see its name.';

type Commit = (next: FlowState) => void;

/**
 * Build the whole flow page into `app` from `state`. Each control reports its
 * change via `commit`. Every control has a stable `data-focus` key, so after a
 * rebuild the control the player was using gets focus back.
 */
export function renderFlow(app: HTMLElement, state: FlowState, commit: Commit): void {
  const focused = focusedKey(app);
  const root = parseNote(state.root)!;
  const chords = diatonicChords(root, state.mode);
  const byNumeral = new Map(chords.map((c) => [c.numeral, c]));

  app.replaceChildren(
    el(
      'header',
      { class: 'site-header' },
      el('img', { class: 'logo', src: 'logo.svg', alt: '', width: 32, height: 32 }),
      el('h1', { id: 'title' }, 'Triada - Triad Explorer'),
    ),
    keySection(state, commit),
    progressionSection(state, chords, byNumeral, commit),
    fretboardsSection(state, byNumeral, commit),
  );

  restoreFocus(app, focused);
}

function keySection(state: FlowState, commit: Commit): HTMLElement {
  // A shared link may name a flat root that the picker does not list; keep it selectable.
  const roots: string[] = KEY_ROOTS.includes(state.root as (typeof KEY_ROOTS)[number])
    ? [...KEY_ROOTS]
    : [...KEY_ROOTS, state.root];
  const rootSelect = field({
    label: 'Key',
    focusKey: 'key-root',
    options: roots.map((n) => [n, displayName(parseNote(n)!)]),
    value: state.root,
    onChange: (v) => commit({ ...state, root: v }),
  });
  const modeSelect = field({
    label: 'Mode',
    focusKey: 'key-mode',
    options: [
      ['maj', 'major'],
      ['min', 'minor'],
    ],
    value: state.mode,
    onChange: (v) => {
      // Keep each chord's scale degree: vi in major becomes VI in minor.
      const mode = v as FlowState['mode'];
      const parts = state.parts.map((p) => ({ ...p, chords: p.chords.map((n) => remapNumeral(n, mode)) }));
      commit({ ...state, mode, parts });
    },
  });
  return el('section', { class: 'controls key-row', 'aria-label': 'Key' }, rootSelect, modeSelect);
}

function progressionSection(
  state: FlowState,
  chords: DiatonicChord[],
  byNumeral: Map<string, DiatonicChord>,
  commit: Commit,
): HTMLElement {
  const setParts = (parts: Part[]) => commit({ ...state, parts });

  const rows = state.parts.map((part, i) => {
    const labelSelect = field({
      label: `Part ${i + 1} label`,
      focusKey: `label-${i}`,
      options: PART_LABELS.map((l) => [l, l]),
      value: part.label,
      onChange: (v) => setParts(replaceAt(state.parts, i, { ...part, label: v as PartLabel })),
      className: 'part-label',
      hideCaption: true,
    });
    const removePart = el(
      'button',
      {
        type: 'button',
        class: 'icon',
        'data-focus': `rm-part-${i}`,
        'aria-label': `Remove part ${i + 1}`,
        onclick: () => setParts(state.parts.filter((_, j) => j !== i)),
      },
      '−',
    );

    const boxes = part.chords.map((numeral, j) => {
      const chord = byNumeral.get(numeral);
      return el(
        'div',
        { class: 'chord-box' },
        el('span', { class: 'numeral' }, numeral),
        el('span', { class: 'chord-name' }, chord ? chordLabel(chord) : numeral),
        el(
          'button',
          {
            type: 'button',
            class: 'icon',
            'data-focus': `rm-chord-${i}-${j}`,
            'aria-label': `Remove chord ${numeral}`,
            onclick: () =>
              setParts(replaceAt(state.parts, i, { ...part, chords: part.chords.filter((_, k) => k !== j) })),
          },
          '−',
        ),
      );
    });

    const addChord = field({
      label: `Add chord to part ${i + 1}`,
      focusKey: `add-${i}`,
      options: chords.map((c) => [c.numeral, `${c.numeral} · ${chordLabel(c)}`]),
      value: '',
      onChange: (v) => setParts(replaceAt(state.parts, i, { ...part, chords: [...part.chords, v] })),
      className: 'add-chord',
      placeholder: 'add chord +',
      hideCaption: true,
    });

    return el(
      'div',
      { class: 'part' },
      el('div', { class: 'part-head' }, labelSelect, removePart),
      el('div', { class: 'chord-row' }, ...boxes, addChord),
    );
  });

  const addPart = el(
    'button',
    {
      type: 'button',
      class: 'add-part',
      'data-focus': 'add-part',
      onclick: () => setParts([...state.parts, { label: 'Verse', chords: [] }]),
    },
    '+ add song part',
  );

  return el(
    'section',
    { class: 'progression', 'aria-label': 'Progression' },
    el('h2', {}, 'Progression'),
    ...(rows.length ? rows : [el('p', { class: 'note' }, 'Add a song part to start.')]),
    addPart,
  );
}

/**
 * Every part's fretboards, in song order, in the same card style as the
 * progression. The string set is read per part, so part-specific sets can be
 * added later without changing this layout.
 */
function fretboardsSection(state: FlowState, byNumeral: Map<string, DiatonicChord>, commit: Commit): HTMLElement {
  const spanSelect = field({
    label: 'Frets 0 to',
    focusKey: 'span',
    options: Array.from({ length: MAX_SPAN }, (_, i) => [String(i + 1), String(i + 1)]),
    value: String(state.span),
    onChange: (v) => commit({ ...state, span: Number(v) }),
  });
  const setSelect = field({
    label: 'String set',
    focusKey: 'set',
    options: STRING_SETS.map((s) => [s.id, s.label]),
    value: state.stringSet,
    onChange: (v) => commit({ ...state, stringSet: v as StringSetId }),
  });

  const readout = el('p', { class: 'readout', 'aria-live': 'polite' }, IDLE_READOUT);
  const section = el(
    'section',
    { class: 'fretboards', 'aria-label': 'Fretboards' },
    el('h2', {}, 'Fretboards'),
    el('div', { class: 'controls panel-head' }, spanSelect, setSelect),
    state.parts.length
      ? el('div', { class: 'part-list' }, ...state.parts.map((part, i) => partFretboards(part, i, state, byNumeral)))
      : el('p', { class: 'note' }, 'Add a song part and a chord to see its fretboards.'),
    readout,
  );
  section.addEventListener('mouseover', (e) => showShape(e, readout));
  section.addEventListener('focusin', (e) => showShape(e, readout));
  return section;
}

function partFretboards(part: Part, index: number, state: FlowState, byNumeral: Map<string, DiatonicChord>): HTMLElement {
  // Per-part string sets will read `part` here; for now every part uses the global set.
  const set = getStringSet(state.stringSet);
  const boards = part.chords.flatMap((numeral) => {
    const chord = byNumeral.get(numeral);
    if (!chord) return [];
    const voicings = findVoicings(buildTriad(chord.root, chord.quality), set, { maxFret: state.span });
    // One board per chord: its inversions never overlap, so they share the neck.
    return [
      el(
        'div',
        { class: 'chord-board' },
        el('h3', { class: 'chord-title' }, `${numeral} · ${chordLabel(chord)}`),
        voicings.length > 0
          ? el('figure', { class: 'board' }, renderFretboard(voicings, { maxFret: state.span, labels: 'role', triadName: chord.name }))
          : el('p', { class: 'note' }, `No shape within frets 0–${state.span}.`),
      ),
    ];
  });

  return el(
    'div',
    { class: 'part' },
    el('div', { class: 'part-head' }, el('h3', { class: 'part-title' }, `${index + 1} · ${part.label}`)),
    part.chords.length > 0
      ? el('div', { class: 'boards' }, ...boards)
      : el('p', { class: 'note' }, 'This part has no chords yet.'),
  );
}

// --- focus ------------------------------------------------------------------

/** The stable key of the control that has focus inside the page, if any. */
function focusedKey(app: HTMLElement): string | null {
  const active = document.activeElement as HTMLElement | null;
  if (!active || !app.contains(active)) return null;
  return active.closest<HTMLElement>('[data-focus]')?.dataset.focus ?? null;
}

/**
 * Put focus back on the same control after a rebuild. If that control was
 * removed (a deleted chord or part), focus the nearest control that remains:
 * the part's add-chord picker for a chord, or the add-part button otherwise.
 */
function restoreFocus(app: HTMLElement, key: string | null): void {
  if (!key) return;
  const find = (k: string) => app.querySelector<HTMLElement>(`[data-focus="${k}"]`);
  const chord = /^rm-chord-(\d+)-\d+$/.exec(key);
  const target = find(key) ?? (chord ? find(`add-${chord[1]}`) : null) ?? find('add-part');
  target?.focus();
}

// --- helpers ----------------------------------------------------------------

function showShape(e: Event, readout: HTMLElement): void {
  const shape = (e.target as Element).closest?.('.voicing');
  readout.textContent = shape?.getAttribute('data-description') ?? IDLE_READOUT;
}

function replaceAt<T>(list: readonly T[], index: number, item: T): T[] {
  return list.map((x, i) => (i === index ? item : x));
}

interface FieldOptions {
  label: string;
  /** Stable key for focus restoration after a rebuild. */
  focusKey: string;
  options: readonly (readonly [string, string])[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  /** Text shown first and selected to prompt the player, e.g. "add chord +". */
  placeholder?: string;
  /** Keep the label for screen readers but don't show it. */
  hideCaption?: boolean;
}

/** A labelled <select>. */
function field({ label, focusKey, options, value, onChange, className = '', placeholder, hideCaption }: FieldOptions): HTMLElement {
  const sel = document.createElement('select');
  sel.setAttribute('aria-label', label);
  sel.dataset.focus = focusKey;
  if (className) sel.className = className;
  if (placeholder !== undefined) sel.add(new Option(placeholder, '', true, true));
  for (const [v, text] of options) sel.add(new Option(text, v));
  if (placeholder === undefined) sel.value = value;
  sel.addEventListener('change', () => {
    if (sel.value !== '') onChange(sel.value);
  });
  return el('label', { class: 'control' }, el('span', { class: hideCaption ? 'sr-only' : '' }, label), sel);
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number | boolean | ((e: Event) => void)> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (typeof v === 'function') node.addEventListener('click', v);
    else if (v !== '') node.setAttribute(k, String(v));
  }
  node.append(...children);
  return node;
}
