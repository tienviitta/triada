import { parseNote, ROOT_NAMES } from '../theory/notes';
import { type Mode } from '../theory/key';
import { STRING_SETS, type StringSetId } from '../fretboard/tuning';

/** The seven part labels from the spec. Several parts may share one. */
export const PART_LABELS = ['Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Bridge', 'Solo', 'Outro'] as const;
export type PartLabel = (typeof PART_LABELS)[number];

/** The twelve style chips from the spec. */
export const STYLE_IDS = [
  'pop', 'rock', 'blues', 'jazz', 'folk', 'ballad', 'edm', 'worship', 'country', 'rnb', 'metal', 'reggae',
] as const;
export type StyleId = (typeof STYLE_IDS)[number];

export const MAX_SPAN = 15;
export const DEFAULT_SPAN = 15;
export const DEFAULT_STRING_SET: StringSetId = '321';

export interface Part {
  label: PartLabel;
  /** Key-relative Roman numerals, e.g. "I", "vi", "vii°", "♭VII". */
  chords: string[];
}

export interface FlowState {
  /** ASCII root name, one of ROOT_NAMES. */
  root: string;
  mode: Mode;
  style: StyleId;
  /** Fret span end, 1 to MAX_SPAN. The span always starts at fret 0. */
  span: number;
  /** One global string set for every part. */
  stringSet: StringSetId;
  parts: Part[];
}

export const DEFAULT_FLOW: FlowState = {
  root: 'C',
  mode: 'maj',
  style: 'pop',
  span: DEFAULT_SPAN,
  stringSet: DEFAULT_STRING_SET,
  parts: [],
};

const VERSION = 'v2';
const NUMERAL = /^♭?(vii|vi|v|iv|iii|ii|i)(°|\+)?$/i;

/**
 * Hash format, version 2:
 *   v2-<root>-<maj|min>-<style>[-span<n>][-str<set>][-<parts>]
 * A sharp is written "s". Fields at their default are left out. Parts are
 * "Label:numeral.numeral" joined by "_". Old triad-view links are not read.
 */
export function serializeFlow(s: FlowState): string {
  const fields = [VERSION, s.root.replace(/#/g, 's'), s.mode, s.style];
  if (s.span !== DEFAULT_SPAN) fields.push(`span${s.span}`);
  if (s.stringSet !== DEFAULT_STRING_SET) fields.push(`str${s.stringSet}`);
  let out = fields.join('-');
  if (s.parts.length > 0) {
    out += '-' + s.parts.map((p) => `${p.label}:${p.chords.join('.')}`).join('_');
  }
  return out;
}

export function parseFlow(hash: string): FlowState {
  const tokens = hash.replace(/^#/, '').split('-');
  if (tokens[0] !== VERSION) return { ...DEFAULT_FLOW, parts: [] };

  const root = (tokens[1] ?? '').replace(/s/g, '#');
  const mode = tokens[2] === 'min' || tokens[2] === 'maj' ? tokens[2] : DEFAULT_FLOW.mode;
  const style = (STYLE_IDS as readonly string[]).includes(tokens[3] ?? '')
    ? (tokens[3] as StyleId)
    : DEFAULT_FLOW.style;

  let span = DEFAULT_SPAN;
  let stringSet: StringSetId = DEFAULT_STRING_SET;

  // Optional fields come next, in fixed order; anything else starts the parts.
  let i = 4;
  for (; i < tokens.length; i++) {
    const t = tokens[i]!;
    const spanMatch = /^span(\d+)$/.exec(t);
    const strMatch = /^str(\d{3})$/.exec(t);
    const selMatch = /^sel(\d+)$/.exec(t);
    if (spanMatch) {
      span = clamp(Number(spanMatch[1]), 1, MAX_SPAN);
    } else if (strMatch && STRING_SETS.some((x) => x.id === strMatch[1])) {
      stringSet = strMatch[1] as StringSetId;
    } else if (selMatch) {
      // Older links carried a selected part; every part is shown now, so ignore it.
    } else {
      break;
    }
  }

  const partsText = tokens.slice(i).join('-');
  return {
    root: parseNote(root) && ROOT_NAMES.includes(root) ? root : DEFAULT_FLOW.root,
    mode,
    style,
    span,
    stringSet,
    parts: partsText ? parseParts(partsText) : [],
  };
}

function parseParts(text: string): Part[] {
  const parts: Part[] = [];
  for (const chunk of text.split('_')) {
    const colon = chunk.indexOf(':');
    const label = colon === -1 ? chunk : chunk.slice(0, colon);
    const body = colon === -1 ? '' : chunk.slice(colon + 1);
    if (!(PART_LABELS as readonly string[]).includes(label)) continue;
    const chords = body.split('.').filter((c) => NUMERAL.test(c));
    parts.push({ label: label as PartLabel, chords });
  }
  return parts;
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}
