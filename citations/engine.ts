/**
 * @file Node-side citation engine: loads bibliography files, formats entries with citeproc (via
 * citation-js) and computes deck-wide citation numbering.
 */

import {readFile, stat} from "node:fs/promises";
import path from "node:path";
import {Cite} from "@citation-js/core";
import "@citation-js/plugin-bibtex";
import "@citation-js/plugin-csl";
import {CitationError, isNotFound, slideMessage, terminalMessage} from "./errors.ts";
import {ensureLocale, type ResolvedStyle, resolveStyle} from "./styles.ts";
import {citedKeys, type ListedKeys, listedKeys} from "./syntax.ts";

/**
 * A formatted bibliography entry
 */
export interface CitationEntry {
  /**
   * Whether the entry is cited anywhere in the deck
   */
  cited: boolean;

  /**
   * Formatted reference (HTML)
   */
  html: string;

  /**
   * Short in-text label for author-date styles (e.g. "Smith et al., 2024")
   */
  label: string;

  /**
   * 1-based position in the bibliography (the citation number for numeric styles)
   */
  n: number;

  /**
   * Formatted reference (plain text)
   */
  text: string;

  /**
   * Issued year (used by `[-@key]`)
   */
  year: string;
}

/**
 * Everything the client needs to render citations
 */
export interface CitationData {
  /**
   * Formatted entries by key: the cited ones, and uncited ones a reference list asks for
   */
  entries: Record<string, CitationEntry>;

  /**
   * Configuration, download or parsing error (without local paths or file contents)
   */
  error?: string;

  /**
   * How multiple numeric citations are grouped: IEEE uses `[1], [2]`, most others `[1, 2]`
   */
  grouping: "combined" | "separate";

  /**
   * Whether the style is numeric (`[1]`) or author-date (`(Smith, 2024)`)
   */
  numeric: boolean;

  /**
   * Keys of the formatted entries in bibliography order (cited entries first for numeric styles)
   */
  order: string[];

  /**
   * Cited keys per slide number
   */
  slides: Record<number, string[]>;
}

/**
 * A slide of the deck
 */
export interface SlideSource {
  /**
   * Slide markdown
   */
  content: string;

  /**
   * Slide frontmatter
   */
  frontmatter: Record<string, unknown>;
}

/**
 * Options for {@link buildCitations}
 */
interface CitationOptions {
  /**
   * Bibliography file(s), relative to `root`
   */
  bibliography: string | string[] | undefined;

  /**
   * Directory downloaded styles and locales are cached in
   */
  cacheDir: string;

  /**
   * Locale (default `en-US`)
   */
  lang: string | undefined;

  /**
   * Directory relative paths are resolved against
   */
  root: string;

  /**
   * Slides, indexed by slide number - 1
   */
  slides: SlideSource[];

  /**
   * Style name or path to a `.csl` file (default `ieee`)
   */
  style: string | undefined;
}

/**
 * A parsed bibliography file
 */
interface ParsedFile {
  /**
   * CSL-JSON items
   */
  data: Record<string, unknown>[];

  /**
   * File modification time (ms) when parsed
   */
  mtime: number;
}

/**
 * Last formatted result (formatting is skipped when nothing relevant changed)
 */
interface FormatCache {
  /**
   * Formatted citation data
   */
  data: CitationData;

  /**
   * Inputs the data was computed from (serialized)
   */
  key: string;
}

/**
 * CSL-JSON date
 */
interface CslDate {
  /**
   * Date parts (`[[year, month, day]]`)
   */
  "date-parts"?: unknown[][];

  /**
   * Free-form date
   */
  literal?: string;
}

/**
 * citation-js input options
 */
type InputOptions = NonNullable<ConstructorParameters<typeof Cite>[1]>;

/**
 * Tags of citeproc's HTML output: its text decorations and display blocks, exactly as it writes
 * them (no other attributes)
 */
const CITEPROC_TAG_RE =
  /<\/?(?:b|div|em|i|span|sub|sup)>|<div class="csl-(?:block|entry|indent|left-margin|right-inline)">|<span style="(?:baseline|font-style:normal;|font-variant:normal;|font-variant:small-caps;|font-weight:normal;|text-decoration:none;|text-decoration:underline;)">/gu;

/**
 * HTML entities produced by citeproc
 */
const ENTITY_RE = /&(#x?[0-9a-f]+|amp|apos|gt|lt|nbsp|quot);/giu;

/**
 * Characters of the named entities in `ENTITY_RE`
 */
const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  nbsp: " ",
  quot: '"',
};

/**
 * Parsed bibliography files by absolute path
 */
const fileCache = new Map<string, ParsedFile>();

/**
 * Last formatted result
 */
let formatCache: FormatCache | undefined = undefined;

/**
 * Log a warning to the Slidev terminal
 * @param message Message
 */
const warn = (message: string) => {
  // oxlint-disable-next-line no-console -- surfaced in the Slidev terminal
  console.warn(`[slidev-theme-illinois] ${message}`);
};

/**
 * Absolute paths of the configured bibliography files
 * @param bibliography Configured path(s)
 * @param root Directory relative paths are resolved against
 * @returns Absolute paths
 */
export const bibliographyPaths = (bibliography: string | string[] | undefined, root: string) =>
  [bibliography ?? []].flat().map(file => path.resolve(root, file));

/**
 * Read and parse (or reuse) a bibliography file
 * @param file Absolute path
 * @returns CSL-JSON items
 */
const parseFile = async (file: string): Promise<Record<string, unknown>[]> => {
  const {mtimeMs} = await stat(file);

  const cached = fileCache.get(file);
  if (cached?.mtime === mtimeMs) {
    return cached.data;
  }

  // Name the input type instead of letting citation-js guess it (it would, e.g., fetch a file
  // whose content is a URL)
  // (citation-js types require every input option; the others have defaults)
  const text = await readFile(file, "utf8");
  const json = path.extname(file).toLowerCase() === ".json";
  const inputOptions = {forceType: json ? "@csl/list+object" : "@biblatex/text"} as InputOptions;
  const cite = new Cite(json ? (JSON.parse(text) as unknown) : text, inputOptions);
  const data = cite.data as Record<string, unknown>[];
  fileCache.set(file, {data, mtime: mtimeMs});
  return data;
};

/**
 * Load a bibliography file. Failures are reported under the configured name: the underlying error
 * names the absolute path and, for syntax errors, quotes the file.
 * @param file Absolute path
 * @param name Path as configured
 * @returns CSL-JSON items
 */
const loadFile = (file: string, name: string) =>
  parseFile(file).catch((error: unknown) => {
    const missing = isNotFound(error);
    const problem = missing ? "was not found" : "could not be loaded";
    throw new CitationError(`Bibliography "${name}" ${problem}`, error, !missing);
  });

/**
 * Convert formatted HTML to plain text (used for tooltips)
 * @param html HTML
 * @returns Plain text
 */
const htmlToText = (html: string) =>
  html.replaceAll(/<[^>]+>/gu, "").replaceAll(ENTITY_RE, (_, entity: string) => {
    if (entity.startsWith("#x") || entity.startsWith("#X")) {
      return String.fromCodePoint(Number.parseInt(entity.slice(2), 16));
    }
    if (entity.startsWith("#")) {
      return String.fromCodePoint(Number.parseInt(entity.slice(1), 10));
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? "";
  });

/**
 * Build an external link
 * @param href Link target
 * @param text Link text
 * @returns HTML
 */
const anchor = (href: string, text: string) =>
  `<a href="${href.replaceAll('"', "&quot;")}" target="_blank" rel="noopener">${text}</a>`;

/**
 * A URL, or a DOI after `doi:`, in the text of a formatted reference. Quotes, `<` and `>` end a
 * match (citeproc escapes `<` and `>` but not quotes); trailing punctuation is left out.
 */
const LINK_RE =
  /(^|[\s(>])(https?:\/\/[^\s<>"']*[^\s<>"'.,;:])|(doi:\s*)(10\.[^\s<>"']*[^\s<>"'.,;:])/giu;

/**
 * Move unbalanced closing parentheses from the end of a link back into the text (`(see
 * https://x.org/a)` vs `https://x.org/a_(b)`)
 * @param link Matched URL or DOI
 * @returns Link and the text that follows it
 */
const trimParens = (link: string): [string, string] => {
  let end = link.length;
  while (
    link[end - 1] === ")" &&
    link.slice(0, end).split(")").length > link.slice(0, end).split("(").length
  ) {
    end -= 1;
  }
  return [link.slice(0, end), link.slice(end)];
};

/**
 * Turn URLs and DOIs in formatted references into links. Reference text is third-party text, and
 * the result is rendered with `v-html`: only text between tags (outside existing links) is scanned,
 * in a single pass, so a link is never matched again inside another link's `href`.
 * @param html Formatted reference
 * @returns HTML with links
 */
const linkify = (html: string) => {
  let inLink = false;

  return html
    .split(/(<[^>]*>)/u)
    .map(part => {
      if (part.startsWith("<")) {
        if (/^<a[\s>]/iu.test(part)) {
          inLink = true;
        } else if (/^<\/a>/iu.test(part)) {
          inLink = false;
        }
        return part;
      }
      if (inLink) {
        return part;
      }

      return part.replaceAll(
        LINK_RE,
        (_, urlLead?: string, url?: string, doiLead?: string, doi?: string) => {
          if (url !== undefined) {
            const [link, rest] = trimParens(url);
            return `${urlLead ?? ""}${anchor(link, link)}${rest}`;
          }
          const [link, rest] = trimParens(doi ?? "");
          return `${doiLead ?? ""}${anchor(`https://doi.org/${link}`, link)}${rest}`;
        },
      );
    })
    .join("");
};

/**
 * Turn the characters that start and end a tag into text
 * @param text Text between two tags
 * @returns Text without `<` and `>`
 */
const escapeAngles = (text: string) => text.replaceAll("<", "&#60;").replaceAll(">", "&#62;");

/**
 * Keep citeproc's own formatting tags in a formatted reference and turn every other `<` and `>`
 * into text. citeproc escapes bibliography text, but not everything a style supplies: a `.csl`
 * file can redefine the locale's quotation marks, which are written out as they are, and the
 * result is rendered with `v-html`.
 * @param html Formatted reference
 * @returns HTML with no other markup than citeproc's formatting tags
 */
const sanitize = (html: string) => {
  let end = 0;
  let result = "";
  for (const match of html.matchAll(CITEPROC_TAG_RE)) {
    result += escapeAngles(html.slice(end, match.index)) + match[0];
    end = match.index + match[0].length;
  }
  return result + escapeAngles(html.slice(end));
};

/**
 * Split citeproc bibliography HTML into per-entry HTML (without the numeric left margin)
 * @param html citeproc bibliography output
 * @returns `[entry ID, html]` pairs in bibliography order
 */
const splitBibliography = (html: string): [string, string][] =>
  html
    .split('<div data-csl-entry-id="')
    .slice(1)
    .map(chunk => {
      const id = chunk.slice(0, chunk.indexOf('"'));
      const body = chunk.slice(chunk.indexOf(">") + 1);

      // Numeric styles wrap the reference in `csl-right-inline` next to a `csl-left-margin` label
      const inline = /<div class="csl-right-inline">([\s\S]*?)<\/div>/u.exec(body)?.[1];
      const content =
        inline ??
        body
          .replace(/(?:\s*<\/div>)+\s*$/u, "")
          .replace(/<div class="csl-left-margin">[\s\S]*?<\/div>/u, "");

      return [id, linkify(sanitize(content.trim()))];
    });

/**
 * Issued year of a CSL-JSON item
 * @param item CSL-JSON item
 * @returns Year, or `n.d.`
 */
const issuedYear = (item: Record<string, unknown>) => {
  const issued = item["issued"] as CslDate | undefined;
  const year = issued?.["date-parts"]?.[0]?.[0];
  if (year !== undefined) {
    return String(year);
  }
  return issued?.literal ?? "n.d.";
};

/**
 * Cite keys of a `keys` option: a string separated by commas, semicolons or spaces
 * @param value Option value, or an item of it
 * @returns Keys (none for anything but a string or a number)
 */
const splitKeys = (value: unknown) => {
  if (typeof value === "number") {
    return [String(value)];
  }
  return typeof value === "string" ? value.split(/[,;\s]+/u).filter(Boolean) : [];
};

/**
 * Entries the deck's reference lists show besides the cited ones: `<Bibliography all>` and
 * `<Bibliography keys>` in slides, and the same options in the frontmatter of `references` slides.
 * Other uncited entries are not formatted, so a published deck does not contain the rest of the
 * bibliography file.
 * @param slides Slides
 * @returns Listed keys
 */
const listedEntries = (slides: SlideSource[]): ListedKeys => {
  let all = false;
  const keys = new Set<string>();

  for (const {content, frontmatter} of slides) {
    const listed = listedKeys(content);
    const options: unknown[] = [];

    // The `references` layout passes its frontmatter on to `<Bibliography>`
    if (frontmatter["layout"] === "references") {
      all ||= frontmatter["all"] === true;
      options.push(frontmatter["keys"]);
    }

    all ||= listed.all;
    for (const key of [...listed.keys, ...options.flat().flatMap(option => splitKeys(option))]) {
      keys.add(key);
    }
  }

  return {all, keys: [...keys].toSorted()};
};

/**
 * Inputs of `formatEntries`
 */
interface FormatInput {
  /**
   * Bibliography items by key
   */
  byId: Map<string, Record<string, unknown>>;

  /**
   * Cited keys that exist in the bibliography
   */
  citedPresent: string[];

  /**
   * Reference list grouping
   */
  grouping: CitationData["grouping"];

  /**
   * Locale
   */
  lang: string;

  /**
   * Cited keys missing from the bibliography
   */
  missing: string[];

  /**
   * Whether the style is numeric
   */
  numeric: boolean;

  /**
   * Set of cited keys
   */
  seen: Set<string>;

  /**
   * Keys cited per slide
   */
  slides: CitationData["slides"];

  /**
   * Resolved style
   */
  style: ResolvedStyle;

  /**
   * Bibliography keys that are not cited but listed by a reference list
   */
  uncited: string[];
}

/**
 * Format the bibliography and in-text labels (throws when the style is malformed)
 * @param input Bibliography items, cited keys and style
 * @returns Citation data
 */
const formatEntries = (input: FormatInput): CitationData => {
  const {byId, citedPresent, grouping, lang, missing, numeric, seen, slides, style, uncited} =
    input;

  // citation-js writes each entry's ID into the bibliography HTML without escaping it, so a key
  // with a quote or `<` in it would end up as markup (rendered with `v-html`). Entries are
  // therefore formatted under generated IDs
  const ids = new Map<string, string>();
  const items: Record<string, unknown>[] = [];
  const keyOf = new Map<string, string>();
  for (const [index, key] of [...citedPresent, ...uncited].entries()) {
    const id = `entry-${index}`;
    ids.set(key, id);
    items.push({...byId.get(key), id});
    keyOf.set(id, key);
  }
  const cite = new Cite(items);

  /**
   * Format bibliography entries
   * @param entryKeys Keys to format
   * @returns `[key, html]` pairs in bibliography order
   */
  const format = (entryKeys: string[]): [string, string][] => {
    if (entryKeys.length === 0) {
      return [];
    }
    const entry = entryKeys.map(key => ids.get(key) ?? "");
    const html = cite.format("bibliography", {entry, format: "html", lang, template: style.name});
    return splitBibliography(html).flatMap(([id, body]): [string, string][] => {
      const key = keyOf.get(id);
      return key === undefined ? [] : [[key, body]];
    });
  };

  // Numeric styles number cited entries first (some styles, e.g. ACM, sort them alphabetically),
  // then append uncited entries; author-date styles sort everything together
  const formatted = numeric
    ? [...format(citedPresent), ...format(uncited)]
    : format([...citedPresent, ...uncited]);

  // Assigning to an object by key would, for the key `__proto__`, replace the object's prototype
  // instead of adding an entry
  const entries: [string, CitationEntry][] = [];
  const order: string[] = [];

  for (const [index, [id, html]] of formatted.entries()) {
    const item = byId.get(id);
    if (item === undefined) {
      continue;
    }
    order.push(id);

    // Author-date styles need a short in-text label ("Smith et al., 2024")
    let label = "";
    if (!numeric && seen.has(id)) {
      // citation-js types only describe bibliography options; citations accept the same ones
      const citationOptions = {entry: ids.get(id), format: "text", lang, template: style.name};
      const text = cite.format("citation", citationOptions as never);
      label = text.trim().replace(/^\((.*)\)$/su, "$1");
    }

    entries.push([
      id,
      {
        cited: seen.has(id),
        html,
        label,
        n: index + 1,
        text: htmlToText(html),
        year: issuedYear(item),
      },
    ]);
  }

  if (missing.length > 0) {
    warn(`Missing citation keys: ${missing.join(", ")}`);
  }

  return {entries: Object.fromEntries(entries), grouping, numeric, order, slides};
};

/**
 * Build the citation data for a deck
 * @param options Options
 * @returns Citation data (never throws; problems are reported in `error`)
 */
export const buildCitations = async (options: CitationOptions): Promise<CitationData> => {
  // Collect cite keys per slide and in order of first appearance
  const cited: string[] = [];
  const seen = new Set<string>();
  const slides: Record<number, string[]> = {};

  for (const [index, {content}] of options.slides.entries()) {
    const keys = citedKeys(content);
    if (keys.length > 0) {
      slides[index + 1] = keys;
    }

    for (const key of keys) {
      if (!seen.has(key)) {
        seen.add(key);
        cited.push(key);
      }
    }
  }

  const styleId = options.style ?? "ieee";
  const lang = options.lang ?? "en-US";

  /**
   * Result without any formatted entries
   * @param error Error message
   * @returns Citation data
   */
  const empty = (error?: string): CitationData => ({
    entries: {},
    ...(error === undefined ? {} : {error}),
    grouping: "combined",
    numeric: true,
    order: [],
    slides,
  });

  const names = [options.bibliography ?? []].flat();
  const paths = bibliographyPaths(names, options.root);
  if (paths.length === 0) {
    return empty(cited.length > 0 ? "No bibliography configured" : undefined);
  }

  // Load bibliography files, style and locale
  const loaded = await Promise.all([
    Promise.all(paths.map((file, index) => loadFile(file, names[index] ?? file))),
    resolveStyle(styleId, options.root, options.cacheDir),
    ensureLocale(lang, options.cacheDir),
  ]).catch((error: unknown) => {
    warn(terminalMessage(error));
    return slideMessage(error);
  });
  if (typeof loaded === "string") {
    return empty(loaded);
  }
  const [files, style] = loaded;
  const listed = listedEntries(options.slides);

  // Reuse the previous result if nothing changed
  const cacheKey = JSON.stringify([
    listed,
    paths,
    paths.map(file => fileCache.get(file)?.mtime),
    style.name,
    lang,
    cited,
    slides,
  ]);
  if (formatCache?.key === cacheKey) {
    return formatCache.data;
  }

  const byId = new Map<string, Record<string, unknown>>();
  const duplicates = new Set<string>();
  for (const item of files.flat()) {
    const id = String(item["id"]);
    if (byId.has(id)) {
      duplicates.add(id);
    }
    byId.set(id, item);
  }
  if (duplicates.size > 0) {
    warn(`Duplicate bibliography keys (the last one wins): ${[...duplicates].join(", ")}`);
  }

  const citedPresent = cited.filter(key => byId.has(key));
  const grouping = /<title>IEEE/u.test(style.xml) ? "separate" : "combined";
  const missing = cited.filter(key => !byId.has(key));
  const numeric = /citation-format="numeric"/u.test(style.xml);
  const listedSet = new Set(listed.keys);
  const uncited = [...byId.keys()].filter(
    key => !seen.has(key) && (listed.all || listedSet.has(key)),
  );

  // A malformed style (or a corrupt download) throws while formatting: report it on the slides
  // instead of failing the build
  try {
    const data = formatEntries({
      byId,
      citedPresent,
      grouping,
      lang,
      missing,
      numeric,
      seen,
      slides,
      style,
      uncited,
    });
    formatCache = {data, key: cacheKey};
    return data;
  } catch (error) {
    const failure = new CitationError(
      `Formatting references with style "${styleId}" failed`,
      error,
      true,
    );
    warn(terminalMessage(failure));
    return empty(slideMessage(failure));
  }
};
