/**
 * @file Resolves CSL styles and locales. Styles and locales that aren't local files are downloaded
 * from the official Citation Style Language repositories (at a pinned commit, so builds are
 * reproducible) on first use, checked and cached on disk.
 */

import {createHash} from "node:crypto";
import {mkdir, readFile, rename, rm, writeFile} from "node:fs/promises";
import path from "node:path";
import {plugins} from "@citation-js/core";
import "@citation-js/plugin-csl";
import {CitationError, isNotFound} from "./errors.ts";

/**
 * Pinned commit of https://github.com/citation-style-language/locales (update deliberately; the
 * commit is part of the cache path, so updating it re-downloads)
 */
const LOCALES_COMMIT = "14940e56f7c783e4173cafbd92e0f5856f2caa14";

/**
 * Pinned commit of https://github.com/citation-style-language/styles (see `LOCALES_COMMIT`)
 */
const STYLES_COMMIT = "eaff8c34fe7e4e9b10c583e53148a26895fdbbb5";

/**
 * Raw file base URL of the locales repository
 */
const LOCALES_URL = `https://raw.githubusercontent.com/citation-style-language/locales/${LOCALES_COMMIT}`;

/**
 * Raw file base URL of the styles repository
 */
const STYLES_URL = `https://raw.githubusercontent.com/citation-style-language/styles/${STYLES_COMMIT}`;

/**
 * Download timeout
 */
const TIMEOUT_MS = 20_000;

/**
 * Short names for common styles (values are CSL repository file names without `.csl`)
 */
const STYLE_ALIASES: Record<string, string> = {
  acm: "association-for-computing-machinery",
  chicago: "chicago-author-date",
  harvard: "harvard-cite-them-right",
  mla: "modern-language-association",
};

/**
 * Valid CSL locale codes (also prevents path traversal in the cache)
 */
const LOCALE_RE = /^[a-z]{2,3}(?:-[A-Z]{2})?$/u;

/**
 * Valid CSL repository style IDs (also prevents path traversal in the cache)
 */
const STYLE_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

/**
 * Parent link of a dependent style
 */
const PARENT_RE =
  /<link\b(?=[^>]*\brel="independent-parent")[^>]*\bhref="[^"]*\/styles\/([^"/]+)"/u;

/**
 * A citation-js registry of named XML documents (only the parts used here)
 */
interface CslRegistry {
  /**
   * Register (or replace) a document
   */
  add: (name: string, xml: string) => void;

  /**
   * Whether a document is registered
   */
  has: (name: string) => boolean;
}

/**
 * The citation-js CSL plugin configuration (only the parts used here)
 */
interface CslConfig {
  /**
   * Registered locales
   */
  locales: CslRegistry;

  /**
   * Registered styles
   */
  styles: CslRegistry;
}

/**
 * The citation-js CSL plugin configuration
 */
const csl = plugins.config.get("@csl") as CslConfig;

/**
 * A resolved style
 */
export interface ResolvedStyle {
  /**
   * Template name registered with citation-js
   */
  name: string;

  /**
   * Style XML
   */
  xml: string;
}

/**
 * In-flight and completed downloads, keyed by cache path (avoids duplicate concurrent requests)
 */
const downloads = new Map<string, Promise<string | undefined>>();

/**
 * Whether a downloaded or cached file is a complete CSL document of the given kind (rejects error
 * pages, captive portals and truncated files)
 * @param text File contents
 * @param root Root element (`locale` or `style`)
 * @returns Whether the document looks complete
 */
const isCslDocument = (text: string, root: "locale" | "style") =>
  new RegExp(`<${root}\\b`, "u").test(text) && text.trimEnd().endsWith(`</${root}>`);

/**
 * Read a cached file, or download it from the first URL that exists and cache it
 * @param cacheFile Absolute cache file path
 * @param urls Candidate URLs, tried in order (a 404 moves on to the next one)
 * @param root Root element the document must have
 * @returns File contents, or `undefined` if no URL exists
 */
const fetchCached = (
  cacheFile: string,
  urls: string[],
  root: "locale" | "style",
): Promise<string | undefined> => {
  const pending = downloads.get(cacheFile);
  if (pending !== undefined) {
    return pending;
  }

  const task = (async () => {
    // Cache hit (a corrupt cache file is downloaded again)
    const cached = await readFile(cacheFile, "utf8").catch(() => undefined);
    if (cached !== undefined && isCslDocument(cached, root)) {
      return cached;
    }

    // Download
    for (const url of urls) {
      // oxlint-disable-next-line no-await-in-loop -- candidates are tried in order
      const response = await fetch(url, {signal: AbortSignal.timeout(TIMEOUT_MS)}).catch(
        (error: unknown) => {
          throw new CitationError(`Downloading ${url} failed (offline?)`, error);
        },
      );
      if (response.status === 404) {
        continue;
      }
      if (!response.ok) {
        throw new CitationError(`Downloading ${url} failed: HTTP ${response.status}`);
      }

      // oxlint-disable-next-line no-await-in-loop -- returns on the first hit
      const text = await response.text();
      if (!isCslDocument(text, root)) {
        throw new CitationError(`Downloading ${url} failed: the response is not a CSL ${root}`);
      }

      // Write atomically, so an interrupted write or a concurrent build never leaves a partial file
      const temporary = `${cacheFile}.${process.pid}.tmp`;
      // oxlint-disable-next-line no-await-in-loop
      await mkdir(path.dirname(cacheFile), {recursive: true});
      try {
        // oxlint-disable-next-line no-await-in-loop
        await writeFile(temporary, text);
        // oxlint-disable-next-line no-await-in-loop
        await rename(temporary, cacheFile);
      } catch (error) {
        // oxlint-disable-next-line no-await-in-loop
        await rm(temporary, {force: true});
        throw error;
      }
      return text;
    }

    return undefined;
  })();

  // Forget failed downloads so they are retried next time
  task.catch(() => downloads.delete(cacheFile));
  downloads.set(cacheFile, task);
  return task;
};

/**
 * Resolve a style name or `.csl` path, registering it with citation-js
 * @param style Style name (`ieee`, `apa`, `acm`, any CSL repository style ID) or path to a `.csl`
 * file
 * @param root Directory relative `.csl` paths are resolved against
 * @param cacheDir Directory downloaded files are cached in
 * @returns Resolved style
 */
export const resolveStyle = async (
  style: string,
  root: string,
  cacheDir: string,
): Promise<ResolvedStyle> => {
  const id = style.trim();

  // Local file
  if (id.endsWith(".csl")) {
    // Failures are reported under the configured name (the underlying error names the absolute
    // path)
    const xml = await readFile(path.resolve(root, id), "utf8").catch((error: unknown) => {
      const missing = isNotFound(error);
      const problem = missing ? "was not found" : "could not be read";
      throw new CitationError(`Citation style file "${id}" ${problem}`, error, !missing);
    });

    // citation-js caches engines by template name: a new name per content picks up edits
    const hash = createHash("sha256").update(xml).digest("hex").slice(0, 16);
    const name = `illinois-local-${hash}`;
    if (!csl.styles.has(name)) {
      csl.styles.add(name, xml);
    }
    return {name, xml};
  }

  // CSL repository style (independent styles live at the root, dependent ones in `dependent/`)
  const styleId = STYLE_ALIASES[id.toLowerCase()] ?? id.toLowerCase();
  if (!STYLE_ID_RE.test(styleId)) {
    throw new CitationError(`Invalid citation style "${style}"`);
  }

  const stylesDir = path.join(cacheDir, "styles", STYLES_COMMIT);
  let xml = await fetchCached(
    path.join(stylesDir, `${styleId}.csl`),
    [`${STYLES_URL}/${styleId}.csl`, `${STYLES_URL}/dependent/${styleId}.csl`],
    "style",
  );
  if (xml === undefined) {
    throw new CitationError(
      `Citation style "${style}" was not found in https://github.com/citation-style-language/styles`,
    );
  }

  // Dependent styles only reference their parent; use the parent's formatting rules
  const parent = PARENT_RE.exec(xml)?.[1];
  if (parent !== undefined && STYLE_ID_RE.test(parent)) {
    xml = await fetchCached(
      path.join(stylesDir, `${parent}.csl`),
      [`${STYLES_URL}/${parent}.csl`],
      "style",
    );
    if (xml === undefined) {
      throw new CitationError(
        `Parent style "${parent}" of citation style "${style}" was not found`,
      );
    }
  }

  const name = `illinois-${styleId}`;
  if (!csl.styles.has(name)) {
    csl.styles.add(name, xml);
  }
  return {name, xml};
};

/**
 * Make sure a CSL locale is registered with citation-js (`en-US` is built in)
 * @param lang Locale code such as `de-DE`
 * @param cacheDir Directory downloaded files are cached in
 */
export const ensureLocale = async (lang: string, cacheDir: string): Promise<void> => {
  if (csl.locales.has(lang)) {
    return;
  }
  if (!LOCALE_RE.test(lang)) {
    throw new CitationError(`Invalid citation locale "${lang}"`);
  }

  const xml = await fetchCached(
    path.join(cacheDir, "locales", LOCALES_COMMIT, `${lang}.xml`),
    [`${LOCALES_URL}/locales-${lang}.xml`],
    "locale",
  );
  if (xml === undefined) {
    const hint = lang.includes("-") ? "" : ' (use a regional code such as "de-DE")';
    throw new CitationError(`Citation locale "${lang}" was not found${hint}`);
  }

  csl.locales.add(lang, xml);
};
