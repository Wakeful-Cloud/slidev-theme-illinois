/**
 * @file Vite plugin exposing the deck's formatted citations as `virtual:illinois-citations`. The
 * module is recomputed whenever a markdown or bibliography file changes, so citation numbers stay
 * correct across the whole deck during development.
 */

import {stat} from "node:fs/promises";
import path from "node:path";
import type {ResolvedSlidevOptions} from "@slidev/types";
import type {Plugin} from "vite";
import {bibliographyPaths, buildCitations} from "./engine.ts";

/**
 * Citation-related `themeConfig` fields
 */
interface CitationThemeConfig {
  /**
   * Bibliography file(s)
   */
  bibliography?: string | string[];

  /**
   * Citation locale
   */
  citationLang?: string;

  /**
   * Citation style name or `.csl` path
   */
  citationStyle?: string;
}

/**
 * Resolved (internal) ID of the virtual module
 */
const RESOLVED_ID = "\0virtual:illinois-citations";

/**
 * Public ID of the virtual module
 */
const VIRTUAL_ID = "virtual:illinois-citations";

/**
 * Check whether a path is an existing file
 * @param file Absolute path
 * @returns Whether the file exists
 */
const isFile = async (file: string) => {
  try {
    const stats = await stat(file);
    return stats.isFile();
  } catch {
    return false;
  }
};

/**
 * Create the citations plugin
 * @param options Resolved Slidev options
 * @returns Vite plugin
 */
export const createCitationsPlugin = (options: ResolvedSlidevOptions): Plugin => {
  // Relative paths in the headmatter are relative to the slides file
  const root = path.dirname(path.resolve(options.entry));

  // Downloaded CSL styles and locales are cached next to the deck's dependencies
  const cacheDir = path.join(options.userRoot, "node_modules", ".cache", "slidev-theme-illinois");

  /**
   * Current citation settings (the headmatter can change while the dev server runs)
   * @returns Citation settings
   */
  const themeConfig = () => (options.data.config.themeConfig ?? {}) as CitationThemeConfig;

  /**
   * Compute the virtual module's JSON
   * @returns Serialized citation data
   */
  const compute = async () => {
    const config = themeConfig();
    const data = await buildCitations({
      bibliography: config.bibliography,
      cacheDir,
      lang: config.citationLang,
      root,
      slides: options.data.slides.map(({content, frontmatter}) => ({content, frontmatter})),
      style: config.citationStyle,
    });
    return JSON.stringify(data);
  };

  /**
   * Files the citations depend on: bibliographies and a local `.csl` style
   * @returns Absolute paths
   */
  const watchedFiles = () => {
    const config = themeConfig();
    const style = config.citationStyle?.trim();
    const files = bibliographyPaths(config.bibliography, root);
    return style?.endsWith(".csl") ? [...files, path.resolve(root, style)] : files;
  };

  // Last served JSON per Vite environment (used to skip no-op updates). `hotUpdate` runs once per
  // environment, so a single value would let the first one hide a change from the others
  const last = new Map<string, string>();

  return {
    // Run after Slidev's own hot-update handler so `options.data` already holds the new slides
    enforce: "post",

    // `hotUpdate` rather than `handleHotUpdate`: only the former also runs when a file is created
    // or deleted (e.g. a bibliography added after the server started)
    async hotUpdate(update) {
      // Vite reports paths with forward slashes; resolve them like the watched paths (Windows)
      if (!watchedFiles().includes(path.resolve(update.file)) && !update.file.endsWith(".md")) {
        return undefined;
      }

      const next = await compute();
      if (next === last.get(this.environment.name)) {
        return undefined;
      }

      const mod = this.environment.moduleGraph.getModuleById(RESOLVED_ID);
      if (mod === undefined) {
        return undefined;
      }
      last.set(this.environment.name, next);
      this.environment.moduleGraph.invalidateModule(mod);
      return [...update.modules, mod];
    },

    async load(id) {
      if (id !== RESOLVED_ID) {
        return undefined;
      }

      // Vite treats watched files as imports of this module and fails to load it if one is
      // missing, so only existing files are registered (`hotUpdate` still sees a missing
      // file once it is created; until then, the slides show the "not found" error)
      const files = watchedFiles();
      const exists = await Promise.all(files.map(file => isFile(file)));
      for (const [index, file] of files.entries()) {
        if (exists[index] === true) {
          this.addWatchFile(file);
        }
      }

      const json = await compute();
      last.set(this.environment.name, json);

      // Not as an object literal: there, a `__proto__` key would set the object's prototype
      // instead of adding an entry
      return `export default JSON.parse(${JSON.stringify(json)})`;
    },

    name: "slidev-theme-illinois:citations",

    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
  };
};
