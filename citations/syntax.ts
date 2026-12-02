/**
 * @file Pandoc-style citation syntax shared by the markdown transformer and the citations plugin.
 *
 * Supported forms:
 * - `[@key]`
 * - `[@key, p. 12]` (locator)
 * - `[see @key; @other, ch. 3]` (prefix, multiple items)
 * - `[-@key]` (suppress author: author-date styles print only the year)
 */

/**
 * A single cited work inside a citation group
 */
export interface CiteItem {
  /**
   * Bibliography key
   */
  key: string;

  /**
   * Locator such as `p. 12`
   */
  locator?: string;

  /**
   * Text before the key such as `see`
   */
  prefix?: string;

  /**
   * Print only the year (author-date styles)
   */
  suppressAuthor?: boolean;
}

/**
 * A citation group found in markdown
 */
interface CiteMatch {
  /**
   * Offset just past the closing bracket
   */
  end: number;

  /**
   * Cited works, in written order
   */
  items: CiteItem[];

  /**
   * Offset of the opening bracket
   */
  start: number;
}

/**
 * Entries a slide lists besides the ones it cites
 */
export interface ListedKeys {
  /**
   * Every entry of the bibliography is listed
   */
  all: boolean;

  /**
   * Keys listed explicitly
   */
  keys: string[];
}

/**
 * A bracketed group containing at least one `@`, not followed by `(` or `[` (which would make it a
 * markdown link); reference definitions (`[@x]: url` at the start of a line) are skipped separately
 */
const GROUP_RE = /\[([^[\]\n]*@[^[\]\n]*)\](?![([])/gu;

/**
 * Text before a group that starts a line (up to three spaces, as for reference definitions)
 */
const LINE_START_RE = /(?:^|\n) {0,3}$/u;

/**
 * One item: optional prefix (which must end in whitespace), optional `-`, `@key`, optional
 * `, locator`
 */
const ITEM_RE = /^(?:(.*\s))?(-?)@([\p{L}\p{N}_][\p{L}\p{N}_:.#$%&+?<>~/-]*?)\s*(?:,\s*(.+))?$/u;

/**
 * A `<Cite>` component with a `keys` (or bound `:keys`) attribute
 */
const CITE_TAG_RE = /<Cite\b[^>]*?\s(:?)keys="([^"]*)"/gu;

/**
 * A `<Bibliography>` component and its attributes
 */
const BIBLIOGRAPHY_TAG_RE = /<Bibliography\b([^>]*)>/giu;

/**
 * An `all` attribute (plain or bound)
 */
const ALL_RE = /\s(?::|v-bind:)?all(?![\w-])/u;

/**
 * An `all` attribute bound to a literal `false`
 */
const ALL_FALSE_RE = /\s(?::|v-bind:)all\s*=\s*(["'])\s*false\s*\1/u;

/**
 * An object spread (`v-bind="options"`), which may set any attribute
 */
const SPREAD_RE = /\sv-bind\s*=/u;

/**
 * A `keys` attribute (plain or bound)
 */
const KEYS_RE = /\s(?::|v-bind:)?keys(?![\w-])/u;

/**
 * A plain `keys="a, b"` attribute
 */
const PLAIN_KEYS_RE = /\skeys="([^"]*)"/u;

/**
 * A `keys` attribute bound to an array literal (`:keys="['a', 'b']"`)
 */
const BOUND_KEYS_RE = /\s(?::|v-bind:)keys="\s*\[([^\]"]*)\]\s*"/u;

/**
 * Everything in a slide that is not prose, besides fenced code. One expression, so that whichever
 * starts first wins, as in markdown: a backtick or `$` inside a tag opens nothing, and a tag inside
 * code is code. In order:
 * - HTML comments
 * - `<script>` and `<style>` blocks, with their content
 * - `tag`: HTML and component tags, with any attribute name Vue accepts (`@click`, `#slot`,
 *   `:[name]`)
 * - display math
 * - inline code
 * - inline math, with Slidev's delimiter rules: `\$` is not a delimiter, the opening `$` is not
 *   followed by a space, and the closing `$` is not preceded by a space or followed by a digit (so
 *   prices like `$5 and $10` are text)
 * - `escape`: an escaped opening bracket
 */
const NON_PROSE_RE = new RegExp(
  [
    /<!--[\s\S]*?-->/u,
    /<(?<raw>script|style)(?=[\s>])[^>]*>[\s\S]*?<\/\k<raw>\s*>/u,
    /(?<tag><\/?[A-Za-z][\w-]*(?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*\/?>)/u,
    /\$\$[\s\S]*?\$\$/u,
    /(?<ticks>`+)[\s\S]*?\k<ticks>/u,
    /(?<!\\)\$(?=\S)(?:[^$\n\\]|\\.)*?(?<=[^\s\\])\$(?!\d)/u,
    /(?<escape>\\\[)/u,
  ]
    .map(part => part.source)
    .join("|"),
  "gu",
);

/**
 * Opening/closing line of a fenced code block
 */
const FENCE_RE = /^[ \t]*(`{3,}|~{3,})/u;

/**
 * Snippet import line (`<<< @/path`)
 */
const SNIPPET_RE = /^\s*<<<\s/u;

/**
 * Replace every character except newlines with a space (keeps offsets intact)
 * @param text Text to blank out
 * @returns Blanked text
 */
const blank = (text: string) => text.replaceAll(/[^\n]/gu, " ");

/**
 * Replace code and math (fenced and inline code, HTML comments, `<script>` and `<style>` blocks,
 * math, snippet imports) with spaces, keeping offsets intact
 * @param content Slide markdown
 * @param prose Also replace HTML tags and escaped brackets, which leaves only prose
 * @returns Masked markdown with identical offsets
 */
const maskCode = (content: string, prose = false): string => {
  let fence: string | undefined = undefined;

  const lines = content.split("\n").map(line => {
    const marker = FENCE_RE.exec(line)?.[1];

    // Inside a fenced block: blank everything until the matching closing fence
    if (fence !== undefined) {
      if (marker !== undefined && marker[0] === fence[0] && marker.length >= fence.length) {
        fence = undefined;
      }
      return blank(line);
    }

    // Opening fence
    if (marker !== undefined) {
      fence = marker;
      return blank(line);
    }

    return SNIPPET_RE.test(line) ? blank(line) : line;
  });

  return lines.join("\n").replaceAll(NON_PROSE_RE, (match: string, ...rest: unknown[]) => {
    // Tags and escaped brackets are matched either way (so nothing inside a tag is taken for code
    // or math), but only blanked when asked for
    const groups = rest.at(-1) as Record<string, string | undefined>;
    const kept = !prose && (groups["tag"] !== undefined || groups["escape"] !== undefined);
    return kept ? match : blank(match);
  });
};

/**
 * Parse a single citation item such as `see @key, p. 12`
 * @param raw Item text
 * @returns Parsed item, or `undefined` if the text is not a citation item
 */
const parseItem = (raw: string): CiteItem | undefined => {
  const match = ITEM_RE.exec(raw.trim());
  if (match === null) {
    return undefined;
  }

  const [, rawPrefix, dash, key, rawLocator] = match;
  if (key === undefined) {
    return undefined;
  }

  const item: CiteItem = {key};

  const locator = rawLocator?.trim();
  if (locator) {
    item.locator = locator;
  }

  const prefix = rawPrefix?.trim();
  if (prefix) {
    item.prefix = prefix;
  }

  if (dash === "-") {
    item.suppressAuthor = true;
  }

  return item;
};

/**
 * Find every citation group in a slide's markdown
 * @param content Slide markdown
 * @returns Citation groups, in document order
 */
export const findCitations = (content: string): CiteMatch[] => {
  const matches: CiteMatch[] = [];

  const masked = maskCode(content, true);

  for (const match of masked.matchAll(GROUP_RE)) {
    // `[@x]: url` at the start of a line is a reference definition
    const end = match.index + match[0].length;
    if (masked[end] === ":" && LINE_START_RE.test(masked.slice(0, match.index))) {
      continue;
    }

    const items = (match[1] ?? "").split(";").map(raw => parseItem(raw));

    // Only treat the group as a citation if every item parses (e.g. `[email me@x.com]` doesn't)
    if (items.length === 0 || items.some(item => item === undefined)) {
      continue;
    }

    matches.push({
      end,
      items: items as CiteItem[],
      start: match.index,
    });
  }

  return matches;
};

/**
 * Keys of `<Cite>` components written directly in a slide (`keys="a, b"` or
 * `:keys="['a', 'b']"`), with their offsets
 * @param content Slide markdown
 * @returns `[offset, key]` pairs
 */
const citeTagKeys = (content: string): [number, string][] =>
  [...maskCode(content).matchAll(CITE_TAG_RE)].flatMap(match => {
    const [, bound, value = ""] = match;
    const keys =
      bound === ":"
        ? [...value.matchAll(/'([^']+)'/gu)].map(([, key]) => key ?? "")
        : value.split(/[,;\s]+/u);
    return keys.filter(Boolean).map((key): [number, string] => [match.index, key]);
  });

/**
 * Unique cite keys of a slide (Pandoc-style citations and `<Cite>` components), in order of first
 * appearance
 * @param content Slide markdown
 * @returns Cite keys
 */
export const citedKeys = (content: string): string[] => {
  const found: [number, string][] = [
    ...findCitations(content).flatMap(match =>
      match.items.map((item): [number, string] => [match.start, item.key]),
    ),
    ...citeTagKeys(content),
  ];
  found.sort(([a], [b]) => a - b);
  return [...new Set(found.map(([, key]) => key))];
};

/**
 * Entries a `<Bibliography>` component lists besides the cited ones
 * @param attributes Attributes of the component, as written
 * @returns Listed keys; everything when the attributes cannot be read statically (an expression
 * or a spread), so the list never comes up short
 */
const tagListedKeys = (attributes: string): ListedKeys => {
  const everything: ListedKeys = {all: true, keys: []};

  // `all`, unless it is bound to a literal `false`; a spread may set it as well
  if ((ALL_RE.test(attributes) && !ALL_FALSE_RE.test(attributes)) || SPREAD_RE.test(attributes)) {
    return everything;
  }
  if (!KEYS_RE.test(attributes)) {
    return {all: false, keys: []};
  }

  const plain = PLAIN_KEYS_RE.exec(attributes)?.[1];
  if (plain !== undefined) {
    return {all: false, keys: plain.split(/[,;\s]+/u).filter(Boolean)};
  }

  // An array literal of quoted keys; anything else is only known at runtime
  const bound = BOUND_KEYS_RE.exec(attributes)?.[1];
  if (bound === undefined || bound.replaceAll(/'[^']*'|[\s,]/gu, "") !== "") {
    return everything;
  }
  return {all: false, keys: [...bound.matchAll(/'([^']+)'/gu)].map(([, key]) => key ?? "")};
};

/**
 * Entries the `<Bibliography>` components written in a slide list besides the cited ones (`all`
 * or specific `keys`)
 * @param content Slide markdown
 * @returns Listed keys
 */
export const listedKeys = (content: string): ListedKeys => {
  const tags = [...maskCode(content).matchAll(BIBLIOGRAPHY_TAG_RE)].map(([, attributes = ""]) =>
    tagListedKeys(attributes),
  );
  return {all: tags.some(tag => tag.all), keys: tags.flatMap(tag => tag.keys)};
};
