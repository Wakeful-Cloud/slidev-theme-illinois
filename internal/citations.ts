/**
 * @file Client-side citation state (hot-reloaded from the citations plugin) and in-text label
 * formatting.
 */

import initial from "virtual:illinois-citations";
import {shallowRef} from "vue";
import type {CitationData, CitationEntry} from "#citations/engine.ts";
import type {CiteItem} from "#citations/syntax.ts";

export type {CiteItem} from "#citations/syntax.ts";

/**
 * A bibliography entry together with its key
 */
interface KeyedEntry extends CitationEntry {
  /**
   * Cite key
   */
  key: string;
}

/**
 * Current citation data (replaced on hot updates)
 */
export const citations = shallowRef<CitationData>(initial);

if (import.meta.hot) {
  import.meta.hot.accept("virtual:illinois-citations", mod => {
    if (mod) {
      citations.value = mod["default"] as CitationData;
    }
  });
}

/**
 * Formatted entry of a cite key. Keys come from slides and bibliography files, so only the data's
 * own entries count: a plain lookup would also find what every object inherits (`constructor`,
 * `toString`, ...).
 * @param data Citation data
 * @param key Cite key
 * @returns Entry, or `undefined` if the key is missing from the bibliography
 */
export const entryOf = (data: CitationData, key: string): CitationEntry | undefined =>
  Object.hasOwn(data.entries, key) ? data.entries[key] : undefined;

/**
 * En dash used in collapsed citation ranges
 */
const EN_DASH = "\u2013";

/**
 * Collapse runs of 3+ consecutive numbers into ranges: `[1, 2, 3, 5]` -> `["1-3", "5"]` (joined with an en dash)
 * @param numbers Citation numbers
 * @returns Labels
 */
const collapse = (numbers: number[]): string[] => {
  const sorted = [...new Set(numbers)].toSorted((a, b) => a - b);
  const labels: string[] = [];

  let start = 0;
  for (let index = 1; index <= sorted.length; index++) {
    // Still inside a run of consecutive numbers
    if (index < sorted.length && sorted[index] === (sorted[index - 1] ?? 0) + 1) {
      continue;
    }

    const run = sorted.slice(start, index);
    if (run.length >= 3) {
      labels.push(`${run[0]}${EN_DASH}${run.at(-1)}`);
    } else {
      labels.push(...run.map(String));
    }
    start = index;
  }

  return labels;
};

/**
 * Format a citation group for a numeric style (`[1]`, `[1, p. 3]`, `[1-3]`)
 * @param items Cited works
 * @param data Citation data
 * @returns In-text label
 */
const formatNumeric = (items: CiteItem[], data: CitationData): string => {
  const simple = items.every(item => !item.prefix && !item.locator && entryOf(data, item.key));

  /**
   * Label of a single item
   * @param item Cited work
   * @returns Label without brackets
   */
  const label = (item: CiteItem) => {
    const entry = entryOf(data, item.key);
    const number = entry ? String(entry.n) : `?${item.key}`;
    const body = item.locator ? `${number}, ${item.locator}` : number;
    return item.prefix ? `${item.prefix} ${body}` : body;
  };

  // IEEE: every item in its own brackets, in numeric order
  if (data.grouping === "separate") {
    const ordered = simple
      ? items.toSorted((a, b) => (entryOf(data, a.key)?.n ?? 0) - (entryOf(data, b.key)?.n ?? 0))
      : items;
    return ordered.map(item => `[${label(item)}]`).join(", ");
  }

  // Most numeric styles: one bracket, ranges collapsed
  if (simple) {
    return `[${collapse(items.map(item => entryOf(data, item.key)?.n ?? 0)).join(", ")}]`;
  }

  const separator = items.some(item => item.locator) ? "; " : ", ";
  return `[${items.map(item => label(item)).join(separator)}]`;
};

/**
 * Format a citation group for an author-date style (`(Smith et al., 2024, p. 3)`)
 * @param items Cited works
 * @param data Citation data
 * @returns In-text label
 */
const formatAuthorDate = (items: CiteItem[], data: CitationData): string => {
  const parts = items.map(item => {
    const entry = entryOf(data, item.key);

    let text = `?${item.key}`;
    if (entry) {
      text = item.suppressAuthor ? entry.year : entry.label;
    }
    if (item.locator) {
      text += `, ${item.locator}`;
    }

    return item.prefix ? `${item.prefix} ${text}` : text;
  });

  return `(${parts.join("; ")})`;
};

/**
 * Format a citation group for in-text display
 * @param items Cited works
 * @param data Citation data
 * @returns In-text label
 */
export const formatCitation = (items: CiteItem[], data: CitationData): string =>
  data.numeric ? formatNumeric(items, data) : formatAuthorDate(items, data);

/**
 * Cite keys given as an array or as a string separated by commas, semicolons or spaces
 * @param value Keys
 * @returns Keys, or `undefined` when `value` is neither an array nor a string
 */
export const splitKeys = (value: unknown): string[] | undefined => {
  if (Array.isArray(value)) {
    return value.map(String).filter(Boolean);
  }
  return typeof value === "string" ? value.split(/[,;\s]+/u).filter(Boolean) : undefined;
};

/**
 * Bibliography entries (in bibliography order)
 * @param keys Keys to include, as for `splitKeys` (default: cited entries, or every entry if `all`
 * is set)
 * @param data Citation data
 * @param all Include uncited entries when `keys` is not given
 * @returns Entries with their keys
 */
export const entriesFor = (
  keys: string[] | string | undefined,
  data: CitationData,
  all = false,
): KeyedEntry[] => {
  const list = splitKeys(keys);
  const wanted = list === undefined ? undefined : new Set(list);
  const result: KeyedEntry[] = [];

  for (const key of data.order) {
    const entry = entryOf(data, key);
    if (entry === undefined) {
      continue;
    }

    const included = wanted === undefined ? all || entry.cited : wanted.has(key);
    if (included) {
      result.push({...entry, key});
    }
  }

  return result;
};

/**
 * Decode citation items encoded by the markdown transformer
 * @param encoded URI-encoded JSON
 * @returns Cited works
 */
export const decodeItems = (encoded: string): CiteItem[] => {
  try {
    return JSON.parse(decodeURIComponent(encoded)) as CiteItem[];
  } catch {
    return [];
  }
};
